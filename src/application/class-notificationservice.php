<?php
/**
 * Decides who is told about new feedback, and sends it.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Application;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\Actor;
use Vifee\Domain\Feedback;
use Vifee\Domain\Mailer;
use Vifee\Domain\RateLimiter;
use Vifee\Domain\Reply;
use Vifee\Domain\SecretService;
use Vifee\Domain\UserDirectory;

/**
 * A feedback tool nobody is notified about is not a working product, so this
 * is core rather than a premium extra.
 *
 * Three rules shape everything below:
 *
 * - Mail is never allowed to break the thing that triggered it. Every send is
 *   isolated; a transport that throws is swallowed, because the reviewer's
 *   feedback is already committed and their request must still succeed.
 * - Nobody is mailed who did not ask. Guest notifications are opt-in.
 * - Nobody is mailed about their own action.
 */
final class NotificationService {
	private const MAX_BODY_EXCERPT = 500;

	public function __construct(
		private readonly Mailer $mailer,
		private readonly NotificationSettings $settings,
		private readonly RateLimiter $rate_limiter,
		private readonly SecretService $secrets,
		private readonly string $site_name = 'WordPress',
		private readonly string $unsubscribe_base_url = '',
		private readonly ?UserDirectory $users = null,
		private readonly string $board_url = '',
		private readonly ?EmailBrand $brand = null,
		private readonly string $confirm_base_url = ''
	) {}

	/**
	 * Asks the owner of an address a guest typed in whether they want reply
	 * mail at all. Anybody holding a review link can enter any address, so
	 * until this link is followed the address gets this one message and no
	 * feedback text.
	 *
	 * @return int Number of messages handed to the transport.
	 */
	public function email_confirmation( string $email, string $reviewer_identity ): int {
		$uuid = str_starts_with( $reviewer_identity, 'reviewer:' ) ? substr( $reviewer_identity, 9 ) : $reviewer_identity;
		if ( '' === $uuid || '' === $this->confirm_base_url ) {
			return 0;
		}
		$url   = add_query_arg(
			array(
				'reviewer' => rawurlencode( $uuid ),
				'token'    => rawurlencode( $this->confirmation_token( $uuid ) ),
			),
			$this->confirm_base_url
		);
		$title = __( 'Confirm your email address', 'vifee-visual-feedback' );

		return $this->deliver(
			array( $email ),
			sprintf(
				/* translators: 1: site name, 2: message title. */
				__( '[%1$s] %2$s', 'vifee-visual-feedback' ),
				$this->site_name,
				$title
			),
			new NotificationEmail(
				$this->site_name,
				$title,
				'',
				array(),
				array(
					/* translators: %s: site name. */
					sprintf( __( 'This address was entered while leaving feedback on %s. Confirm it to get an email when somebody replies.', 'vifee-visual-feedback' ), $this->site_name ),
					__( 'If it was not you, ignore this message: nothing more will be sent.', 'vifee-visual-feedback' ),
				),
				$url,
				__( 'Confirm my address', 'vifee-visual-feedback' )
			),
			'confirm'
		);
	}

	public function confirmation_token( string $reviewer_uuid ): string {
		return $this->secrets->hash( 'confirm:' . $reviewer_uuid );
	}

	public function confirmation_token_matches( string $reviewer_uuid, string $token ): bool {
		return $this->secrets->matches( 'confirm:' . $reviewer_uuid, $token );
	}

	/**
	 * @param list<string> $manager_recipients Resolved manager addresses.
	 * @return int Number of messages handed to the transport.
	 */
	public function feedback_created( Feedback $feedback, Actor $author, array $manager_recipients, ?string $author_email = null ): int {
		if ( ! $this->settings->sends_immediately() ) {
			return 0;
		}
		$subject = sprintf(
			/* translators: %s: site name. */
			__( '[%s] New feedback', 'vifee-visual-feedback' ),
			$this->site_name
		);
		$message = $this->message(
			sprintf(
				/* translators: %s: reviewer display name. */
				__( '%s left new feedback.', 'vifee-visual-feedback' ),
				$author->display_name()
			),
			$feedback->content(),
			$this->feedback_meta( $feedback )
		);

		return $this->deliver( $this->recipients_excluding_actor( $manager_recipients, $author_email ), $subject, $message, 'feedback' );
	}

	/**
	 * @param list<string> $manager_recipients Resolved manager addresses.
	 * @param string|null  $thread_author_email Guest address, when they opted in.
	 * @param string|null  $wp_thread_author_email Registered thread author's
	 *                                          address, resolved by the caller
	 *                                          in smart mode only.
	 * @return int Number of messages handed to the transport.
	 */
	public function reply_created(
		Reply $reply,
		Actor $author,
		array $manager_recipients,
		?string $thread_author_email = null,
		?string $thread_author_identity = null,
		?string $author_email = null,
		?string $wp_thread_author_email = null,
		array $mentioned_user_ids = array()
	): int {
		if ( ! $this->settings->notifies_authors_instantly() ) {
			return 0;
		}
		$subject = sprintf(
			/* translators: %s: site name. */
			__( '[%s] New reply', 'vifee-visual-feedback' ),
			$this->site_name
		);
		$headline = sprintf(
			/* translators: %s: reviewer display name. */
			__( '%s replied to a feedback thread.', 'vifee-visual-feedback' ),
			$author->display_name()
		);

		// Managers are notified because of their role and unsubscribe by changing
		// the setting; a guest was mailed because of an opt-in and must be able to
		// revoke it from the message itself. Two explicit lists, each deduplicated
		// case-insensitively against every other recipient AND the author, so an
		// address collision can never make someone hear about their own reply.
		//
		// Smart mode drops the manager mass-ping on purpose — the digest covers
		// them — so even a caller handing us addresses cannot turn smart into
		// immediate. The dispatcher already passes an empty list there; this
		// keeps the guarantee local to the rules that own it.
		$manager_list = $this->recipients_excluding_actor(
			$this->settings->sends_immediately() ? $manager_recipients : array(),
			$author_email
		);
		// The mention mail already told them; one message per reply is enough.
		$mentioned    = array_map( 'strtolower', $this->emails_for( $mentioned_user_ids ) );
		$manager_list = array_values( array_filter( $manager_list, static fn ( string $email ): bool => ! in_array( strtolower( $email ), $mentioned, true ) ) );

		$guest_list = array();
		if (
			$this->settings->notifies_guests_about_replies()
			&& null !== $thread_author_email
			&& '' !== $thread_author_email
			&& $thread_author_identity !== $author->identity()
			&& strtolower( $thread_author_email ) !== strtolower( (string) $author_email )
			&& ! in_array( strtolower( $thread_author_email ), array_map( 'strtolower', $manager_list ), true )
			&& ! in_array( strtolower( $thread_author_email ), $mentioned, true )
		) {
			$guest_list[] = $thread_author_email;
		}

		// A registered thread author is reached the same way as the guest copy,
		// minus the unsubscribe notice: they control their account, not an
		// opt-in token. Deduplicated against every other channel so nobody is
		// mailed twice for one reply.
		$wp_author_list = array();
		if (
			null !== $wp_thread_author_email
			&& '' !== $wp_thread_author_email
			&& strtolower( $wp_thread_author_email ) !== strtolower( (string) $author_email )
			&& strtolower( $wp_thread_author_email ) !== strtolower( (string) $thread_author_email )
			&& ! in_array( strtolower( $wp_thread_author_email ), array_map( 'strtolower', array_merge( $manager_list, $guest_list ) ), true )
			&& ! in_array( strtolower( $wp_thread_author_email ), $mentioned, true )
		) {
			$wp_author_list[] = $wp_thread_author_email;
		}

		$sent = $this->deliver( $manager_list, $subject, $this->message( $headline, $reply->content() ), 'reply' );

		if ( array() !== $guest_list ) {
			$sent += $this->deliver(
				$guest_list,
				$subject,
				$this->message(
					$headline,
					$reply->content(),
					array(),
					__( 'You are getting this because you asked to follow your feedback.', 'vifee-visual-feedback' ),
					$this->unsubscribe_url( (string) $thread_author_identity )
				),
				'reply'
			);
		}

		if ( array() !== $wp_author_list ) {
			$sent += $this->deliver( $wp_author_list, $subject, $this->message( $headline, $reply->content() ), 'reply' );
		}

		return $sent;
	}

	/**
	 * Tells people named in a reply, at once in every mode except off — like an
	 * assignment, a mention names someone who must not wait for a digest.
	 *
	 * @param list<int> $user_ids Mentioned WordPress users; the author is skipped.
	 * @return int Number of messages handed to the transport.
	 */
	public function mentioned( Reply $reply, Actor $author, array $user_ids ): int {
		if ( NotificationSettings::MODE_OFF === $this->settings->mode() ) {
			return 0;
		}
		$user_ids = array_diff( $user_ids, array( $author->wp_user_id() ) );
		if ( array() === $user_ids ) {
			return 0;
		}
		$subject = sprintf(
			/* translators: 1: site name, 2: author display name. */
			__( '[%1$s] %2$s mentioned you', 'vifee-visual-feedback' ),
			$this->site_name,
			$author->display_name()
		);
		$headline = sprintf(
			/* translators: %s: author display name. */
			__( '%s mentioned you in a feedback thread.', 'vifee-visual-feedback' ),
			$author->display_name()
		);
		return $this->deliver( $this->emails_for( $user_ids ), $subject, $this->message( $headline, $reply->content() ), 'mention' );
	}

	/**
	 * @param array<int> $user_ids
	 * @return list<string>
	 */
	private function emails_for( array $user_ids ): array {
		if ( null === $this->users ) {
			return array();
		}
		$emails = array();
		foreach ( array_unique( $user_ids ) as $user_id ) {
			$email = $this->users->email_for( (int) $user_id );
			if ( null !== $email && '' !== $email ) {
				$emails[] = $email;
			}
		}
		return $emails;
	}

	/**
	 * Tells one person about a change to their assignment: the new owner when
	 * an item is assigned, the former owner when it is explicitly cleared.
	 *
	 * Assignment is the one instant mail that runs in every mode except off:
	 * unlike creation noise it names exactly one person who agreed to look at
	 * something, and digest-only smart managers are not exempt because the
	 * assignee may never appear in any digest sample.
	 *
	 * @param bool $cleared True for the unassigned variant, addressed to the
	 *                      person the item was taken away from.
	 * @return int Number of messages handed to the transport (0 when the
	 *             recipient has no resolvable address).
	 */
	public function assigned( Feedback $feedback, int $assignee_user_id, Actor $changed_by, bool $cleared = false ): int {
		if ( NotificationSettings::MODE_OFF === $this->settings->mode() ) {
			return 0;
		}
		// Nobody is mailed about their own action, including assigning or
		// clearing an item on themselves while triaging.
		if ( $changed_by->is_wp_user() && $changed_by->wp_user_id() === $assignee_user_id ) {
			return 0;
		}
		$email = null === $this->users ? null : $this->users->email_for( $assignee_user_id );
		if ( null === $email || '' === $email ) {
			return 0;
		}

		if ( $cleared ) {
			$subject = sprintf(
				/* translators: %s: site name. */
				__( 'Feedback unassigned · %s', 'vifee-visual-feedback' ),
				$this->site_name
			);
			$headline = __( 'This feedback is no longer assigned to you.', 'vifee-visual-feedback' );
		} else {
			$subject = sprintf(
				/* translators: %s: site name. */
				__( 'New feedback assigned to you · %s', 'vifee-visual-feedback' ),
				$this->site_name
			);
			$headline = sprintf(
				/* translators: %s: reporter display name. */
				__( '%s reported this feedback:', 'vifee-visual-feedback' ),
				$this->reporter_name( $feedback )
			);
		}
		return $this->deliver(
			array( $email ),
			$subject,
			$this->message( $headline, $feedback->content(), $this->feedback_meta( $feedback ) ),
			'assignment'
		);
	}

	private function reporter_name( Feedback $feedback ): string {
		$name = trim( $feedback->author_display_name() );
		return '' !== $name ? $name : __( 'A reviewer', 'vifee-visual-feedback' );
	}

	/**
	 * Sends one summary covering the last day.
	 *
	 * Called from cron, so there is nobody to show an error to: a quiet day
	 * sends nothing rather than an empty message, and a failing transport is
	 * swallowed exactly as it is for immediate mail.
	 *
	 * @param array{feedbackCount:int,replyCount:int,pages:array<string,int>,samples:list<string>} $summary
	 * @param list<string>                                                                          $recipients
	 * @return int Number of messages handed to the transport.
	 */
	public function daily_digest( array $summary, array $recipients ): int {
		if ( ! $this->settings->sends_daily_digest() ) {
			return 0;
		}
		$feedback_count = (int) ( $summary['feedbackCount'] ?? 0 );
		$reply_count    = (int) ( $summary['replyCount'] ?? 0 );
		if ( 0 === $feedback_count && 0 === $reply_count ) {
			return 0;
		}

		$subject = sprintf(
			/* translators: %s: site name. */
			__( '[%s] Feedback summary', 'vifee-visual-feedback' ),
			$this->site_name
		);

		$headline = sprintf(
			/* translators: 1: number of new feedback items, 2: number of new replies. */
			__( 'Since the last summary: %1$d new feedback items and %2$d new replies.', 'vifee-visual-feedback' ),
			$feedback_count,
			$reply_count
		);
		$lines = array();

		$pages = is_array( $summary['pages'] ?? null ) ? $summary['pages'] : array();
		if ( array() !== $pages ) {
			$lines[] = __( 'Pages with new feedback:', 'vifee-visual-feedback' );
			foreach ( $pages as $url => $total ) {
				$lines[] = sprintf( '  %s (%d)', (string) $url, (int) $total );
			}
			$lines[] = '';
		}

		$samples = is_array( $summary['samples'] ?? null ) ? $summary['samples'] : array();
		if ( array() !== $samples ) {
			$lines[] = __( 'Most recent:', 'vifee-visual-feedback' );
			foreach ( $samples as $sample ) {
				$excerpt = self::strip_markdown( (string) $sample );
				if ( mb_strlen( $excerpt ) > 120 ) {
					$excerpt = mb_substr( $excerpt, 0, 120 ) . '…';
				}
				$lines[] = '  - ' . $excerpt;
			}
		}

		return $this->deliver(
			$this->recipients_excluding_actor( $recipients, null ),
			$subject,
			new NotificationEmail(
				$this->site_name,
				$headline,
				'',
				array(),
				$lines,
				'' !== $this->board_url ? $this->board_url : null,
				__( 'Open the feedback board', 'vifee-visual-feedback' )
			),
			'digest'
		);
	}

	/**
	 * A milestone report for the feedback managers (e.g. a closed review
	 * round), sent in every mode except off — like assignment mail, it is one
	 * deliberate event, not per-comment noise.
	 *
	 * @param list<string> $recipients Manager addresses.
	 * @param list<string> $lines      Pre-formatted body lines.
	 * @return int Number of messages handed to the transport.
	 */
	public function manager_summary( array $recipients, string $title, array $lines, ?string $action_url = null, string $action_label = '' ): int {
		if ( NotificationSettings::MODE_OFF === $this->settings->mode() ) {
			return 0;
		}

		return $this->deliver(
			$this->recipients_excluding_actor( $recipients, null ),
			sprintf(
				/* translators: 1: site name, 2: summary title, e.g. a review round. */
				__( '[%1$s] %2$s', 'vifee-visual-feedback' ),
				$this->site_name,
				$title
			),
			new NotificationEmail(
				$this->site_name,
				$title,
				'',
				array(),
				$lines,
				$action_url ?? ( '' !== $this->board_url ? $this->board_url : null ),
				'' !== $action_label ? $action_label : __( 'Open the feedback board', 'vifee-visual-feedback' )
			),
			'manager_summary'
		);
	}

	/**
	 * A one-off message to a guest reviewer composed by an add-on, e.g. a
	 * confirmation of what they accepted. Carries the same unsubscribe footer
	 * as every other guest mail.
	 *
	 * @param list<string> $lines Pre-formatted body lines.
	 * @return int Number of messages handed to the transport.
	 */
	public function guest_message( string $email, string $reviewer_identity, string $title, array $lines ): int {
		$unsubscribe = $this->unsubscribe_url( $reviewer_identity );

		return $this->deliver(
			array( $email ),
			sprintf(
				/* translators: 1: site name, 2: message title. */
				__( '[%1$s] %2$s', 'vifee-visual-feedback' ),
				$this->site_name,
				$title
			),
			new NotificationEmail(
				$this->site_name,
				$title,
				'',
				array(),
				$lines,
				null,
				'',
				__( 'You are getting this because you left feedback on this site.', 'vifee-visual-feedback' ),
				$unsubscribe,
				null !== $unsubscribe ? __( 'Stop receiving these', 'vifee-visual-feedback' ) : ''
			),
			'guest_message'
		);
	}

	/**
	 * Tells one guest reviewer where their feedback stands, e.g. when a review
	 * round is closed. Not tied to a notification mode: a manager sends it on
	 * purpose. Carries the unsubscribe link like every other guest mail.
	 *
	 * @param list<string> $done Excerpts of the reviewer's finished items.
	 * @param list<string> $open Excerpts of the reviewer's unfinished items.
	 * @return int Number of messages handed to the transport.
	 */
	public function reviewer_summary( string $email, string $reviewer_identity, string $title, array $done, array $open ): int {
		if ( array() === $done && array() === $open ) {
			return 0;
		}
		$lines = array();
		foreach ( array(
			array( __( 'Done:', 'vifee-visual-feedback' ), $done ),
			array( __( 'Still open:', 'vifee-visual-feedback' ), $open ),
		) as list( $heading, $items ) ) {
			if ( array() === $items ) {
				continue;
			}
			$lines[] = $heading;
			foreach ( $items as $item ) {
				$excerpt = self::strip_markdown( $item );
				$lines[] = '  - ' . ( mb_strlen( $excerpt ) > 120 ? mb_substr( $excerpt, 0, 120 ) . '…' : $excerpt );
			}
			$lines[] = '';
		}
		$unsubscribe = $this->unsubscribe_url( $reviewer_identity );

		return $this->deliver(
			array( $email ),
			sprintf(
				/* translators: 1: site name, 2: summary title, e.g. a review round. */
				__( '[%1$s] %2$s', 'vifee-visual-feedback' ),
				$this->site_name,
				$title
			),
			new NotificationEmail(
				$this->site_name,
				$title,
				'',
				array(),
				$lines,
				null,
				'',
				__( 'You are getting this because you left feedback on this site.', 'vifee-visual-feedback' ),
				$unsubscribe,
				null !== $unsubscribe ? __( 'Stop receiving these', 'vifee-visual-feedback' ) : ''
			),
			'summary'
		);
	}

	/**
	 * A guest was mailed because they opted in, so every message must carry the
	 * way out. Managers get no such link: their address comes from a setting
	 * they control.
	 */
	private function unsubscribe_url( string $identity ): ?string {
		$uuid = str_starts_with( $identity, 'reviewer:' ) ? substr( $identity, 9 ) : $identity;
		if ( '' === $uuid || '' === $this->unsubscribe_base_url ) {
			return null;
		}
		return add_query_arg(
			array(
				'reviewer' => rawurlencode( $uuid ),
				'token'    => rawurlencode( $this->unsubscribe_token( $uuid ) ),
			),
			$this->unsubscribe_base_url
		);
	}

	/**
	 * A signed value proving the holder may unsubscribe exactly one reviewer.
	 * Unguessable, and useless for any other reviewer.
	 */
	public function unsubscribe_token( string $reviewer_uuid ): string {
		return $this->secrets->hash( 'unsubscribe:' . $reviewer_uuid );
	}

	public function unsubscribe_token_matches( string $reviewer_uuid, string $token ): bool {
		return $this->secrets->matches( 'unsubscribe:' . $reviewer_uuid, $token );
	}

	/**
	 * @param list<string> $recipients
	 * @return list<string>
	 */
	private function recipients_excluding_actor( array $recipients, ?string $author_email ): array {
		// Actor deliberately carries no email address — reviewer emails are
		// encrypted at rest and never travel through the domain — so the caller
		// supplies it when it knows one.
		$own = strtolower( trim( (string) $author_email ) );
		return array_values(
			array_filter(
				array_unique( array_map( 'strval', $recipients ) ),
				static fn ( string $address ): bool => '' !== trim( $address ) && ( '' === $own || strtolower( trim( $address ) ) !== $own )
			)
		);
	}

	/**
	 * @param list<string> $recipients
	 */
	private function deliver( array $recipients, string $subject, NotificationEmail $message, string $bucket ): int {
		$sent = 0;
		foreach ( $recipients as $recipient ) {
			try {
				// Bounded per recipient rather than globally, so one noisy page
				// cannot exhaust everybody else's allowance.
				// Canonical, so FOO@example.com and foo@example.com share one allowance.
				$this->rate_limiter->assert_allowed( 'vifee_notify_' . $bucket, strtolower( trim( $recipient ) ), 30, 3600 );
			} catch ( RateLimitException ) {
				continue;
			}
			try {
				if ( $this->mailer->send( $recipient, $subject, $message->text(), $message->html( $this->brand ) ) ) {
					++$sent;
				}
			} catch ( \Throwable ) {
				// The feedback is already committed. A failing transport is not
				// allowed to turn a successful request into an error.
				continue;
			}
		}
		return $sent;
	}

	/**
	 * Flattens stored comment markdown to the plain text an email can carry.
	 *
	 * Comments are stored as markdown and rendered client-side; mail has no
	 * such renderer, so every excerpt must arrive pre-flattened. Fenced
	 * blocks vanish wholesale (their content is noise without formatting),
	 * http(s) links keep their target visible in parentheses while other
	 * schemes — a mailed javascript: URL would be a trap — drop it and keep
	 * the label. Links are tokenised out before the global marker pass and
	 * restored afterwards (the same NUL-token approach the client-side
	 * renderer uses for fenced blocks), so emphasis or inline-code markers
	 * inside a target URL cannot corrupt it byte-for-byte. Emphasis and
	 * inline-code markers elsewhere are stripped, and list markers survive
	 * because they carry meaning even as bare text. Pure and static so the
	 * flattening can be pinned without any WordPress around.
	 */
	public static function strip_markdown( string $text ): string {
		// A fenced block becomes one space so neighbouring words stay apart.
		$plain = (string) preg_replace( '/```.*?```/s', ' ', $text );

		// Tokenise links out first: the flattened replacement is parked in a
		// NUL-delimited token so the marker pass below cannot touch its URL.
		$tokens = array();
		$plain  = (string) preg_replace_callback(
			'!\[([^\]]*)\]\(([^)\s]+)\)!',
			static function ( array $link ) use ( &$tokens ): string {
				$label    = str_replace( array( '**', '*', '`' ), '', $link[1] );
				$tokens[] = 1 === preg_match( '!^https?://!i', $link[2] )
					? $label . ' (' . $link[2] . ')'
					: $label;
				return "\x00" . ( count( $tokens ) - 1 ) . "\x00";
			},
			$plain
		);

		$plain = str_replace( '**', '', $plain );
		$plain = str_replace( '*', '', $plain );
		$plain = str_replace( '`', '', $plain );

		$plain = (string) preg_replace_callback(
			'/\x00(\d+)\x00/',
			static fn ( array $token ): string => $tokens[ (int) $token[1] ] ?? '',
			$plain
		);

		return trim( (string) preg_replace( '/\s+/', ' ', $plain ) );
	}

	/**
	 * @param array<string, string> $meta
	 */
	private function message( string $headline, string $content, array $meta = array(), string $footer_note = '', ?string $footer_url = null ): NotificationEmail {
		$excerpt = self::strip_markdown( $content );
		if ( mb_strlen( $excerpt ) > self::MAX_BODY_EXCERPT ) {
			$excerpt = mb_substr( $excerpt, 0, self::MAX_BODY_EXCERPT ) . '…';
		}
		return new NotificationEmail(
			$this->site_name,
			$headline,
			$excerpt,
			$meta,
			array(),
			// A guest (the only recipient with an unsubscribe footer) cannot open wp-admin.
			null === $footer_url && '' !== $this->board_url ? $this->board_url : null,
			__( 'Open the feedback board', 'vifee-visual-feedback' ),
			$footer_note,
			$footer_url,
			null !== $footer_url ? __( 'Stop receiving these', 'vifee-visual-feedback' ) : ''
		);
	}

	/** @return array<string, string> */
	private function feedback_meta( Feedback $feedback ): array {
		return array_filter(
			array(
				__( 'Page', 'vifee-visual-feedback' )     => $feedback->page()->canonical_url(),
				__( 'Priority', 'vifee-visual-feedback' ) => $feedback->priority(),
				__( 'Status', 'vifee-visual-feedback' )   => $feedback->status(),
			),
			static fn ( string $value ): bool => '' !== $value
		);
	}
}
