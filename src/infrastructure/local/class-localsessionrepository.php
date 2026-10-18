<?php
declare(strict_types=1);

namespace Vifee\Infrastructure\Local;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use RuntimeException;
use Vifee\Domain\Clock;
use Vifee\Domain\ReviewLink;
use Vifee\Domain\ReviewSession;
use Vifee\Domain\UtcTimestamp;
use Vifee\Domain\Uuid;
use Vifee\Domain\Repository\SessionRepository;
use Vifee\Infrastructure\WordPress\WpClock;

final class LocalSessionRepository implements SessionRepository {
	public function __construct(
		private readonly \wpdb $wpdb,
		private readonly string $table,
		private readonly string $review_links_table,
		private readonly string $reviewers_table,
		private readonly LocalReviewLinkRepository $links,
		private readonly LocalReviewerRepository $reviewers,
		private readonly ?Clock $clock = null
	) {}

	/** Injected clock wins; the fallback keeps ad-hoc constructions working. */
	private function now(): UtcTimestamp {
		return ( $this->clock ?? new WpClock() )->now();
	}

	public function save( ReviewSession $session ): void {
		$now = $this->now()->database_value();
		$ok  = $this->wpdb->insert(
			$this->table,
			array(
				'uuid'           => $session->uuid()->value(),
				'review_link_id' => $this->links->local_id( $session->review_link_uuid() ),
				'reviewer_id'    => $this->reviewers->local_id( $session->reviewer_uuid() ),
				'secret_hash'    => $session->secret_hash(),
				'csrf_hash'      => $session->csrf_hash(),
				'expires_at_utc' => $session->expires_at()->database_value(),
				'created_at_utc' => $now,
			),
			array( '%s', '%d', '%d', '%s', '%s', '%s', '%s' )
		);
		if ( false === $ok ) {
			throw new RuntimeException( 'Review session could not be saved.' ); }
	}
	/**
	 * Whether the guest still holds an unexpired session on a live link that
	 * may read the page. Mail about a thread follows the access the widget
	 * would grant right now.
	 */
	public function reviewer_has_access( Uuid $reviewer, string $page_key ): bool {
		$wpdb  = $this->wpdb;
		$now   = $this->now()->database_value();
		$links = $wpdb->get_results(
			$wpdb->prepare(
				'SELECT l.scope, l.page_key, l.can_view FROM %i s INNER JOIN %i l ON l.id = s.review_link_id INNER JOIN %i r ON r.id = s.reviewer_id WHERE r.uuid = %s AND s.expires_at_utc >= %s AND l.revoked_at_utc IS NULL AND ( l.expires_at_utc IS NULL OR l.expires_at_utc >= %s )',
				$this->table,
				$this->review_links_table,
				$this->reviewers_table,
				$reviewer->value(),
				$now,
				$now
			),
			ARRAY_A
		);
		foreach ( (array) $links as $link ) {
			$scoped = 'page' === ReviewLink::normalise_scope( (string) $link['scope'] ) && '' !== (string) $link['page_key'];
			if ( 1 === (int) $link['can_view'] && ( ! $scoped || (string) $link['page_key'] === $page_key ) ) {
				return true;
			}
		}
		return false;
	}

	public function find_by_secret_hash( string $secret_hash ): ?ReviewSession {
		$wpdb = $this->wpdb;
		$row  = $wpdb->get_row(
			$wpdb->prepare(
				'SELECT s.*, l.uuid AS link_uuid, r.uuid AS reviewer_uuid FROM %i s INNER JOIN %i l ON l.id = s.review_link_id INNER JOIN %i r ON r.id = s.reviewer_id WHERE s.secret_hash = %s',
				$this->table,
				$this->review_links_table,
				$this->reviewers_table,
				$secret_hash
			),
			ARRAY_A
		);
		if ( ! is_array( $row ) ) {
			return null; }
		return new ReviewSession(
			Uuid::from_string( $row['uuid'] ),
			Uuid::from_string( $row['link_uuid'] ),
			Uuid::from_string( $row['reviewer_uuid'] ),
			$row['secret_hash'],
			$row['csrf_hash'],
			UtcTimestamp::from_string( $row['expires_at_utc'] )
		);
	}
}
