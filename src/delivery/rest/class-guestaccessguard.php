<?php
declare(strict_types=1);

namespace Vifee\Delivery\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Application\RateLimitException;
use Vifee\Application\ReviewAccessService;
use Vifee\Domain\Actor;
use Vifee\Domain\Feedback;
use Vifee\Domain\RateLimiter;
use Vifee\Domain\Repository\WorkflowRepository;
use Vifee\Domain\ReviewLink;

/**
 * Server-side enforcement of guest review-link rights and page scope.
 *
 * Everything here resolves through the request-scoped seam in
 * ReviewAccessService::link_for_session_actor(): managers and logged-in users
 * never pass through session resolution, so they have no link and every gate
 * below is a no-op for them. Raw tokens never appear here.
 */
final class GuestAccessGuard {
	use EnvelopeResponse;

	/** Writes one guest identity may make per 10 minutes and per day, and one review link per day. */
	public const WRITES_PER_IDENTITY     = 60;
	public const WRITES_PER_IDENTITY_DAY = 150;
	public const WRITES_PER_LINK_DAY     = 600;

	public function __construct(
		private readonly ReviewAccessService $review_access,
		private readonly ?RateLimiter $limits = null
	) {}

	/**
	 * The review link behind a guest session actor, or null when the actor is
	 * a manager or logged-in user or has no session.
	 */
	public function link_for( Actor $actor ): ?ReviewLink {
		return $this->review_access->link_for_session_actor( $actor ); }

	/**
	 * 403 envelope when the actor's link forbids writes, 429 once the guest or
	 * the link spent its write budget, else null. Every guest mutation route
	 * calls this, so one budget bounds what a link can add however many
	 * sessions it activates.
	 */
	public function write_denial( Actor $actor ): ?\WP_REST_Response {
		$link = $this->link_for( $actor );
		if ( null === $link ) {
			return null;
		}
		if ( ! $link->allows_comment() ) {
			return $this->error( 'vifee_guest_read_only', __( 'Your review link allows viewing only.', 'vifee-visual-feedback' ), 403 );
		}
		try {
			$this->limits?->assert_allowed( 'guest_write', $actor->identity(), self::WRITES_PER_IDENTITY, 600 );
			// A day's share per session: one guest alone cannot spend the link's budget.
			$this->limits?->assert_allowed( 'guest_write_day', $actor->identity(), self::WRITES_PER_IDENTITY_DAY, 86400 );
			$this->limits?->assert_allowed( 'guest_write_link', $link->uuid()->value(), self::WRITES_PER_LINK_DAY, 86400 );
		} catch ( RateLimitException $error ) {
			return $this->error( 'rate_limited', $error->getMessage(), 429 );
		}
		return null;
	}

	/** Whether the actor's link allows writing, for presenting rights: unlike write_denial() it spends no budget. */
	public function can_write( Actor $actor ): bool {
		$link = $this->link_for( $actor );
		return null === $link || $link->allows_comment();
	}

	/**
	 * The page key a guest is confined to, or null when unrestricted.
	 *
	 * Scope is MANDATORY, never an optional guard: callers must turn this into
	 * a hard predicate on reads and an existence-masking denial on writes.
	 */
	public function page_scope( Actor $actor ): ?string {
		$link = $this->link_for( $actor );
		return null !== $link && $link->restricts_to_page() ? $link->page_key() : null;
	}

	/**
	 * Same 404 shape for "another page" and "does not exist" — no leak.
	 * $target_page_key is the STORED key of the targeted row
	 * (FeedbackService::snapshot_of()) or of a not-yet-persisted draft
	 * (PageIdentity::key()); null means the row does not exist.
	 */
	public function scope_denial( Actor $actor, ?string $target_page_key ): ?\WP_REST_Response {
		$scope = $this->page_scope( $actor );
		return null !== $scope && $target_page_key !== $scope ? $this->not_found_denial() : null;
	}

	/**
	 * True when the guest may READ this specific feedback row: without view
	 * rights nothing is readable, and page scope masks rows on other pages
	 * exactly like missing rows (no existence leak).
	 */
	public function read_denial( Actor $actor, ?string $target_page_key ): bool {
		$link = $this->link_for( $actor );
		if ( null === $link ) {
			return false;
		}
		if ( ! $link->allows_view() ) {
			return true;
		}
		return ! $link->restricts_to_page() ? false : $target_page_key !== $link->page_key();
	}

	/**
	 * Not-found envelope for a specific row a guest may not READ
	 * (view rights or page scope), else null.
	 */
	public function read_denial_response( Actor $actor, ?string $target_page_key ): ?\WP_REST_Response {
		return $this->read_denial( $actor, $target_page_key ) ? $this->not_found_denial() : null;
	}

	/**
	 * Not-found envelope for one item the actor may not open, else null: an
	 * archived item for anyone but a manager, and for a review-link guest an
	 * item an add-on keeps out of their list (e.g. another revision round).
	 */
	public function item_denial( Actor $actor, ?Feedback $feedback, bool $archived_for_accounts = false ): ?\WP_REST_Response {
		if ( null === $feedback || $actor->is_manager() ) {
			return null;
		}
		// The admin panel shows archived items to every account with access, so their files must open there too.
		if ( WorkflowRepository::ARCHIVED_STATUS === $feedback->status() && ! ( $archived_for_accounts && $actor->is_wp_user() ) ) {
			return $this->not_found_denial();
		}
		$link = $this->link_for( $actor );
		/**
		 * Whether a review-link guest may open this feedback item. An add-on
		 * that narrows the widget's list (vifee_widget_feedback_source) narrows
		 * single items here, so a known uuid does not reach past the list.
		 *
		 * @param bool       $allowed
		 * @param string     $feedback_uuid
		 * @param ReviewLink $link
		 */
		return null !== $link && ! apply_filters( 'vifee_guest_can_access_feedback', true, $feedback->uuid()->value(), $link )
			? $this->not_found_denial()
			: null;
	}

	private function not_found_denial(): \WP_REST_Response {
		return $this->error( 'not_found', __( 'Feedback does not exist.', 'vifee-visual-feedback' ), 404 );
	}
}
