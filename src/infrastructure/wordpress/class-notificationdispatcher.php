<?php
/**
 * Wires the notification service to the plugin's domain events.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Infrastructure\WordPress;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Application\EmailBrand;
use Vifee\Application\NotificationService;
use Vifee\Application\NotificationSettings;
use Vifee\Domain\Actor;
use Vifee\Domain\Feedback;
use Vifee\Domain\FeedbackChanges;
use Vifee\Domain\Mentions;
use Vifee\Domain\Reply;
use Vifee\Domain\Repository\FeedbackRepository;
use Vifee\Domain\Repository\ReviewerRepository;
use Vifee\Domain\Repository\WorkflowRepository;

/**
 * Recipient resolution belongs here, not in the service: working out who holds
 * `manage_vifee_feedback` is a WordPress question, and keeping it out of the
 * application layer is what lets the notification rules be unit tested without
 * a database.
 *
 * The feedback/reviewer repositories come from factories injected by
 * ServiceContainer, so this dispatcher shares the wiring of the REST controllers.
 * They are factories rather than instances because this class is constructed
 * during `Plugin::boot()`, before WordPress has loaded pluggable.php.
 */
final class NotificationDispatcher {
	public const OPTION_MODE        = NotificationSettings::OPTION_MODE;
	public const OPTION_RECIPIENTS  = NotificationSettings::OPTION_RECIPIENTS;
	public const OPTION_GUEST       = NotificationSettings::OPTION_GUEST;
	public const OPTION_LAST_DIGEST = 'vifee_last_digest_sent';

	private ?DeferredMailer $mailer = null;

	/** @var list<string>|null */
	private ?array $manager_recipients = null;

	/**
	 * @param \Closure(): FeedbackRepository                      $feedback_repository
	 * @param \Closure(): ReviewerRepository                      $reviewer_repository
	 * @param (\Closure(\Vifee\Domain\Uuid, string): bool)|null  $guest_access Whether a guest may still read a page.
	 */
	public function __construct(
		private readonly \Closure $feedback_repository,
		private readonly \Closure $reviewer_repository,
		private readonly ?\Closure $guest_access = null
	) {}

	public function register(): void {
		add_action( 'vifee_feedback_created', array( $this, 'on_feedback_created' ), 10, 2 );
		add_action( 'vifee_reply_created', array( $this, 'on_reply_created' ), 10, 2 );
		add_action( 'vifee_reply_updated', array( $this, 'on_reply_updated' ), 10, 3 );
		add_action( 'vifee_feedback_updated', array( $this, 'on_feedback_updated' ), 10, 4 );
		// Reuses the existing daily maintenance event rather than scheduling a
		// second one, so there is one cron entry to reason about.
		add_action( 'vifee_daily_maintenance', array( $this, 'send_daily_digest' ) );
		add_filter( 'vifee_send_reviewer_summary', array( $this, 'send_reviewer_summary' ), 10, 4 );
		add_filter( 'vifee_send_manager_summary', array( $this, 'send_manager_summary' ), 10, 5 );
	}

	/**
	 * Mails every guest author among the given feedback items the state of
	 * their own items. Add-ons trigger it (e.g. when a review round is closed);
	 * guests without an address or who unsubscribed are skipped.
	 *
	 * Hooked as a filter so the caller learns how many reviewers were mailed.
	 *
	 * @param mixed        $sent           Count from earlier listeners.
	 * @param list<string> $feedback_uuids
	 * @param list<string> $done_statuses  Status keys that count as done.
	 */
	public function send_reviewer_summary( $sent, array $feedback_uuids, string $title, array $done_statuses ): int {
		$sent = (int) $sent;
		if ( NotificationSettings::MODE_OFF === $this->settings()->mode() ) {
			return $sent;
		}
		$by_author = array();
		foreach ( $feedback_uuids as $raw ) {
			try {
				$feedback = ( $this->feedback_repository )()->find( \Vifee\Domain\Uuid::from_string( (string) $raw ) );
			} catch ( \Throwable ) {
				continue;
			}
			if ( null === $feedback || ! str_starts_with( $feedback->author_identity(), 'reviewer:' ) || ! $this->guest_can_read( $feedback->author_identity(), $feedback ) ) {
				continue;
			}
			$group = in_array( $feedback->status(), $done_statuses, true ) ? 'done' : 'open';
			$by_author[ $feedback->author_identity() ][ $group ][] = $feedback->content();
		}

		$service = $this->notification_service();
		foreach ( $by_author as $identity => $groups ) {
			$email = $this->guest_thread_author_email( $identity );
			if ( null === $email ) {
				continue;
			}
			$sent += $service->reviewer_summary( $email, $identity, $title, $groups['done'] ?? array(), $groups['open'] ?? array() );
		}
		return $sent;
	}

	/**
	 * Mails the notification recipients from Settings (or every feedback
	 * manager when none are set) a report an add-on composed, e.g. a closed
	 * review round. Returns how many were mailed.
	 *
	 * @param mixed        $sent  Count from earlier listeners.
	 * @param list<string> $lines Body lines.
	 */
	public function send_manager_summary( $sent, string $title, array $lines, ?string $action_url = null, string $action_label = '' ): int {
		return (int) $sent + $this->notification_service()->manager_summary( $this->manager_recipients(), $title, array_values( array_map( 'strval', $lines ) ), $action_url, $action_label );
	}

	/**
	 * Mails a guest reviewer a message an add-on composed; nothing when
	 * notifications are off or the guest left no address or unsubscribed.
	 *
	 * @param list<string> $lines Body lines.
	 */
	public function send_guest_message( string $reviewer_identity, string $title, array $lines ): int {
		if ( NotificationSettings::MODE_OFF === $this->settings()->mode() || ! str_starts_with( $reviewer_identity, 'reviewer:' ) ) {
			return 0;
		}
		// No session check here: add-ons send this right after the guest's own
		// action, and PRO's portal guests never hold a review-link session.
		$email = $this->guest_thread_author_email( $reviewer_identity );
		return null === $email ? 0 : $this->notification_service()->guest_message( $email, $reviewer_identity, $title, $lines );
	}

	/**
	 * A guest's address once its owner confirmed it. Before that the address
	 * gets only the confirmation link, at most once a week, and the caller
	 * mails nothing.
	 */
	private function guest_thread_author_email( string $identity ): ?string {
		try {
			$uuid      = \Vifee\Domain\Uuid::from_string( substr( $identity, 9 ) );
			$reviewers = ( $this->reviewer_repository )();
			$email     = $reviewers->notifiable_email( $uuid );
			$pending   = null === $email ? $reviewers->claim_confirmation( $uuid ) : null;
			if ( null !== $pending ) {
				$this->notification_service()->email_confirmation( $pending, $identity );
			}
			return $email;
		} catch ( \Throwable ) {
			return null;
		}
	}

	/** Archived threads and guests whose link is gone or no longer reaches the page get no mail. */
	private function guest_can_read( string $identity, Feedback $feedback ): bool {
		if ( WorkflowRepository::ARCHIVED_STATUS === $feedback->status() ) {
			return false;
		}
		try {
			return null === $this->guest_access || ( $this->guest_access )( \Vifee\Domain\Uuid::from_string( substr( $identity, 9 ) ), $feedback->page()->key() );
		} catch ( \Throwable ) {
			return false;
		}
	}

	public function send_daily_digest(): void {
		global $wpdb;
		$tables = ( new \Vifee\Infrastructure\Local\TableRegistry() )->all( $wpdb->prefix );

		/*
		 * The window is [checkpoint, now), not a fixed "last 24 hours", so a
		 * missed or disabled cron run loses nothing. Catch-up is capped at
		 * seven days so an offline site does not try to summarize a month at
		 * once. A short-lived lock keeps overlapping cron triggers from
		 * double-sending the same window, and the checkpoint advances even on
		 * a quiet day (nothing was missed).
		 */
		$now   = time();
		$since = (int) get_option( self::OPTION_LAST_DIGEST, 0 );
		$since = 0 === $since ? $now - DAY_IN_SECONDS : max( $since, $now - 7 * DAY_IN_SECONDS );

		$lock = 'vifee_digest_lock';
		if ( false !== get_transient( $lock ) ) {
			return;
		}
		set_transient( $lock, 1, 10 * MINUTE_IN_SECONDS );
		try {
			$summary = ( new \Vifee\Infrastructure\Local\LocalDigestQuery( $wpdb, $tables['feedback'], $tables['replies'] ) )
				->summary_since( gmdate( 'Y-m-d H:i:s', $since ) );
			$this->notification_service()->daily_digest( $summary, $this->manager_recipients() );
			update_option( self::OPTION_LAST_DIGEST, $now, false );
		} finally {
			delete_transient( $lock );
		}
	}

	public function on_feedback_created( Feedback $feedback, Actor $actor ): void {
		if ( ! $this->settings()->sends_immediately() ) {
			/*
			 * Smart deliberately stays quiet here — the digest covers new
			 * feedback, and nobody else is notified about a brand-new thread
			 * (the creator is excluded from their own event anyway). Daily
			 * and off were already silent via the service gate; returning
			 * early also skips the recipient lookups for nothing.
			 */
			return;
		}
		$this->notification_service()->feedback_created(
			$feedback,
			$actor,
			$this->manager_recipients(),
			$this->actor_email( $actor )
		);
	}

	public function on_reply_created( Reply $reply, Actor $actor ): void {
		// Stored tokens passed the mention filter on save, so every id left is a person to tell.
		$mentioned = self::mentioned_ids( $reply->content() );
		$this->notification_service()->mentioned( $reply, $actor, $mentioned );
		$settings = $this->settings();
		if ( ! $settings->notifies_authors_instantly() ) {
			return;
		}
		$feedback = ( $this->feedback_repository )()->find( $reply->feedback_uuid() );
		// Resolving the guest also mails the address confirmation, so it waits for the opt-in.
		$guest = $settings->notifies_guests_about_replies()
			? $this->guest_thread_author( $feedback )
			: array(
				'email'    => null,
				'identity' => null,
			);

		$this->notification_service()->reply_created(
			$reply,
			$actor,
			$settings->sends_immediately() ? $this->manager_recipients() : array(),
			$guest['email'],
			$guest['identity'],
			$this->actor_email( $actor ),
			$this->wp_thread_author_email( $feedback ),
			$mentioned
		);
	}

	/** An edit mails only the people it newly mentions; it is not a new reply for anybody else. */
	public function on_reply_updated( Reply $reply, Actor $actor, Reply $previous ): void {
		$added = array_diff( self::mentioned_ids( $reply->content() ), self::mentioned_ids( $previous->content() ) );
		if ( array() !== $added ) {
			$this->notification_service()->mentioned( $reply, $actor, array_values( $added ) );
		}
	}

	/** @return list<int> */
	private static function mentioned_ids( string $content ): array {
		return array_values( array_filter( array_map( 'intval', Mentions::ids( $content ) ) ) );
	}

	/**
	 * Assignment changes are the one edit worth an instant ping in every mode
	 * except off: they name exactly one person whose ownership moved, and a
	 * digest-only manager policy must not silence them. Only EXPLICIT assignee
	 * intent mails — an explicit new id or an explicit clear — and only when it
	 * actually moves ownership: re-saving the current assignee is a non-event
	 * everywhere else in the codebase (no activity row), so it is a non-event
	 * here too.
	 *
	 * The event fires after commit, so the row's previous state can no longer
	 * be derived from storage: it travels with the event as the optional
	 * fourth argument (listeners registered for three keep working).
	 */
	public function on_feedback_updated( Feedback $feedback, FeedbackChanges $changes, Actor $actor, ?Feedback $previous = null ): void {
		if ( NotificationSettings::MODE_OFF === $this->settings()->mode() ) {
			return;
		}
		$target = self::assignment_mail_target( $changes, $previous );
		// Someone who lost access is not mailed the feedback when their assignment is cleared.
		if ( null !== $target && ( user_can( $target['user_id'], Capabilities::READ_FEEDBACK ) || user_can( $target['user_id'], Capabilities::MANAGE_FEEDBACK ) ) ) {
			$this->notification_service()->assigned( $feedback, $target['user_id'], $actor, $target['cleared'] );
		}
	}

	/**
	 * The one person this assignment edit mails, or null for silence. Kept
	 * pure and public because the surrounding method is WP-coupled by design:
	 * this way the value-comparison matrix stays unit-testable without
	 * WordPress.
	 *
	 * @param FeedbackChanges $changes  Requested changes.
	 * @param Feedback|null   $previous State before the change; null when the
	 *                                   caller could not capture it.
	 * @return array{user_id:int,cleared:bool}|null Mail recipient and variant.
	 */
	public static function assignment_mail_target( FeedbackChanges $changes, ?Feedback $previous ): ?array {
		$new_assignee    = $changes->assignee_wp_user_id();
		$former_assignee = $previous?->assignee_wp_user_id();

		// A missing previous state cannot prove the set was a no-op, so it
		// stays on the defensive mail-on-set side rather than risking a
		// silently dropped assignment.
		if ( null !== $new_assignee && $new_assignee !== $former_assignee ) {
			return array(
				'user_id' => $new_assignee,
				'cleared' => false,
			);
		}
		if ( null === $new_assignee && $changes->clears_assignee() && null !== $former_assignee ) {
			return array(
				'user_id' => $former_assignee,
				'cleared' => true,
			);
		}
		return null;
	}

	/**
	 * The guest who opened the thread, when they left an address and have not
	 * unsubscribed. Returns nulls otherwise; the service treats that as "do not
	 * mail a guest", which is also the correct behaviour when the address cannot
	 * be decrypted.
	 *
	 * @param Feedback|null $feedback Thread's feedback, when it still exists.
	 * @return array{email:?string,identity:?string}
	 */
	private function guest_thread_author( ?Feedback $feedback ): array {
		if ( null === $feedback || ! str_starts_with( $feedback->author_identity(), 'reviewer:' ) || ! $this->guest_can_read( $feedback->author_identity(), $feedback ) ) {
			return array(
				'email'    => null,
				'identity' => null,
			);
		}
		return array(
			'email'    => $this->guest_thread_author_email( $feedback->author_identity() ),
			'identity' => $feedback->author_identity(),
		);
	}

	/**
	 * Registered users are representable in the identity scheme (`wp:<id>`),
	 * so smart mode can reach the thread author directly instead of through
	 * the encrypted guest channel. An author who cannot be resolved simply
	 * gets nothing — the same contract guests have.
	 *
	 * @param Feedback|null $feedback Thread's feedback, when it still exists.
	 */
	private function wp_thread_author_email( ?Feedback $feedback ): ?string {
		if ( null === $feedback || ! str_starts_with( $feedback->author_identity(), 'wp:' ) ) {
			return null;
		}
		// Access is checked now, not when the thread was opened: a Client whose
		// role was taken away stops hearing about it.
		$user_id = (int) substr( $feedback->author_identity(), 3 );
		if ( ! user_can( $user_id, Capabilities::READ_FEEDBACK ) && ! user_can( $user_id, Capabilities::MANAGE_FEEDBACK ) ) {
			return null;
		}
		return ( new WpUserDirectory() )->email_for( $user_id );
	}

	public function settings(): NotificationSettings {
		$recipients = get_option( self::OPTION_RECIPIENTS, '' );
		return new NotificationSettings(
			(string) get_option( self::OPTION_MODE, NotificationSettings::MODE_IMMEDIATE ),
			$this->parse_recipients( is_string( $recipients ) ? $recipients : '' ),
			(bool) get_option( self::OPTION_GUEST, false )
		);
	}

	public function notification_service(): NotificationService {
		return new NotificationService(
			$this->mailer ??= new DeferredMailer( new WpMailer() ),
			$this->settings(),
			new WpRateLimiter(),
			new WpSecretService(),
			(string) get_bloginfo( 'name' ),
			rest_url( 'vifee/v1/notifications/unsubscribe' ),
			new WpUserDirectory(),
			admin_url( 'admin.php?page=vifee' ),
			$this->email_brand(),
			rest_url( 'vifee/v1/notifications/confirm' )
		);
	}

	private function email_brand(): ?EmailBrand {
		$branding = Branding::current();
		if ( $branding->is_default() ) {
			return null;
		}
		return new EmailBrand( $branding->name(), $branding->logo_url(), $branding->has_vifee_logo() ? 24 : 28 );
	}

	/**
	 * Everyone who can act on feedback, plus any addresses configured by hand.
	 * Falling back to the site admin means a fresh install still notifies
	 * somebody instead of silently dropping every message.
	 *
	 * @return list<string>
	 */
	private function manager_recipients(): array {
		return $this->manager_recipients ??= $this->resolve_manager_recipients();
	}

	/** @return list<string> */
	private function resolve_manager_recipients(): array {
		$configured = $this->settings()->manager_recipients();
		if ( array() !== $configured ) {
			return $configured;
		}
		$addresses = array();
		foreach ( get_users( array( 'capability' => Capabilities::MANAGE_FEEDBACK ) ) as $user ) {
			// The capability query misses AccessSettings::filter_caps(): re-check.
			if ( $user instanceof \WP_User && is_email( $user->user_email ) && user_can( $user, Capabilities::MANAGE_FEEDBACK ) ) {
				$addresses[] = $user->user_email;
			}
		}
		if ( array() === $addresses ) {
			$admin = get_option( 'admin_email', '' );
			if ( is_string( $admin ) && is_email( $admin ) ) {
				$addresses[] = $admin;
			}
		}
		return array_values( array_unique( $addresses ) );
	}

	private function actor_email( Actor $actor ): ?string {
		if ( ! $actor->is_wp_user() ) {
			// Guest addresses are encrypted at rest and deliberately unavailable
			// here; a guest is excluded from their own thread mail by identity.
			return null;
		}
		$user = get_user_by( 'id', (int) $actor->wp_user_id() );
		return $user instanceof \WP_User && is_email( $user->user_email ) ? $user->user_email : null;
	}

	/** @return list<string> */
	private function parse_recipients( string $raw ): array {
		$addresses = array();
		$parts     = preg_split( '/[\s,;]+/', $raw );
		foreach ( is_array( $parts ) ? $parts : array() as $candidate ) {
			$candidate = sanitize_email( trim( (string) $candidate ) );
			if ( '' !== $candidate && is_email( $candidate ) ) {
				$addresses[] = $candidate;
			}
		}
		return array_values( array_unique( $addresses ) );
	}
}
