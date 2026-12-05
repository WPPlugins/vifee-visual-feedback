<?php
/**
 * Daily retention sweep for expired sessions, stale temporary uploads, the
 * deferred file-deletion queue and reviewer rows nothing refers to.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Infrastructure\Local;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\BinaryStorage;

/**
 * Lives in Infrastructure on purpose: retention is raw wpdb/file plumbing
 * with no business rules, so keeping it beside the repositories preserves
 * the Application layer's WordPress-free guarantee.
 *
 * Both sweeps run in batches until the backlog is empty or the time budget
 * is spent; one fixed batch per day could not keep up with a busy site.
 */
final class MaintenanceService {
	private const BATCH_SIZE                  = 200;
	private const TIME_BUDGET                 = 20;
	private const MAX_BATCHES                 = 100;
	private const EXPIRED_LINK_RETENTION_DAYS = 90;
	private const REVIEWER_RETENTION_DAYS     = 30;

	public function __construct(
		private readonly \wpdb $wpdb,
		private readonly array $tables,
		private readonly BinaryStorage $storage
	) {}

	public function run(): void {
		$deadline = time() + self::TIME_BUDGET;
		$this->purge_expired_sessions( $deadline );
		$this->purge_long_expired_links();
		( new LocalStorageCleanupQueue( $this->wpdb, $this->storage ) )->flush();
		$this->purge_stale_temporary_attachments( $deadline );
		$this->purge_unreferenced_reviewers( $deadline );
	}

	private function purge_expired_sessions( int $deadline ): void {
		$wpdb = $this->wpdb;
		$now  = gmdate( 'Y-m-d H:i:s' );
		for ( $batch = 0; $batch < self::MAX_BATCHES; $batch++ ) {
			$deleted = $wpdb->query(
				$wpdb->prepare(
					'DELETE FROM %i WHERE expires_at_utc < %s LIMIT %d',
					$this->tables['sessions'],
					$now,
					self::BATCH_SIZE
				)
			);
			if ( ! is_int( $deleted ) || self::BATCH_SIZE > $deleted || time() >= $deadline ) {
				return;
			}
		}
	}

	private function purge_long_expired_links(): void {
		$wpdb   = $this->wpdb;
		$cutoff = gmdate( 'Y-m-d H:i:s', time() - self::EXPIRED_LINK_RETENTION_DAYS * DAY_IN_SECONDS );
		$wpdb->query(
			$wpdb->prepare(
				'DELETE s FROM %i s INNER JOIN %i l ON l.id = s.review_link_id WHERE l.expires_at_utc < %s',
				$this->tables['sessions'],
				$this->tables['review_links'],
				$cutoff
			)
		);
		$uuids   = $wpdb->get_col( $wpdb->prepare( 'SELECT uuid FROM %i WHERE expires_at_utc < %s', $this->tables['review_links'], $cutoff ) );
		$deleted = $wpdb->query( $wpdb->prepare( 'DELETE FROM %i WHERE expires_at_utc < %s', $this->tables['review_links'], $cutoff ) );
		if ( false === $deleted ) {
			return;
		}
		foreach ( is_array( $uuids ) ? $uuids : array() as $uuid ) {
			/** This action is documented in src/delivery/rest/class-adminreviewlinkcontroller.php */
			do_action( 'vifee_review_link_deleted', (string) $uuid );
		}
	}

	private function purge_stale_temporary_attachments( int $deadline ): void {
		$wpdb   = $this->wpdb;
		$cutoff = gmdate( 'Y-m-d H:i:s', time() - DAY_IN_SECONDS );
		for ( $batch = 0; $batch < self::MAX_BATCHES; $batch++ ) {
			$rows = $wpdb->get_results(
				$wpdb->prepare(
					'SELECT id, storage_key FROM %i WHERE state = %s AND created_at_utc < %s LIMIT %d',
					$this->tables['attachments'],
					'temporary',
					$cutoff,
					self::BATCH_SIZE
				),
				ARRAY_A
			);
			$rows = is_array( $rows ) ? $rows : array();

			$removed = 0;
			$stuck   = array();
			foreach ( $rows as $row ) {
				// A row claimed since the SELECT is no longer temporary, and its file is in use.
				$deleted = $wpdb->query( $wpdb->prepare( "DELETE FROM %i WHERE id = %d AND state = 'temporary'", $this->tables['attachments'], (int) $row['id'] ) );
				if ( 1 !== $deleted ) {
					continue;
				}
				++$removed;
				try {
					$this->storage->delete( (string) $row['storage_key'] );
				} catch ( \Throwable ) { // phpcs:ignore Squiz.Commenting -- a stuck file must not block the rest of the sweep; the queue retries it tomorrow.
					$stuck[] = (string) $row['storage_key'];
				}
			}
			( new LocalStorageCleanupQueue( $wpdb, $this->storage ) )->enqueue( $stuck );
			// Nothing removed means the same stuck rows would be re-selected forever.
			if ( 0 === $removed || self::BATCH_SIZE > count( $rows ) || time() >= $deadline ) {
				return;
			}
		}
	}

	/**
	 * A reviewer row holds the guest's encrypted e-mail; once its sessions are
	 * purged and nothing it wrote remains, it is personal data kept for nothing.
	 * A row carrying an opt-out stays: opt-outs belong to the address (see
	 * LocalReviewerRepository::address()) and must outlive the threads.
	 */
	private function purge_unreferenced_reviewers( int $deadline ): void {
		$wpdb      = $this->wpdb;
		$reviewers = $this->tables['reviewers'];
		$cutoff    = gmdate( 'Y-m-d H:i:s', time() - self::REVIEWER_RETENTION_DAYS * DAY_IN_SECONDS );
		for ( $batch = 0; $batch < self::MAX_BATCHES; $batch++ ) {
			$deleted = $wpdb->query(
				$wpdb->prepare(
					'DELETE FROM %i WHERE created_at_utc < %s AND unsubscribed_at_utc IS NULL'
					. ' AND NOT EXISTS (SELECT 1 FROM %i WHERE reviewer_id = %i.id)'
					. ' AND NOT EXISTS (SELECT 1 FROM %i WHERE author_reviewer_id = %i.id)'
					. ' AND NOT EXISTS (SELECT 1 FROM %i WHERE author_reviewer_id = %i.id)'
					. ' AND NOT EXISTS (SELECT 1 FROM %i WHERE owner_reviewer_id = %i.id)'
					. ' AND NOT EXISTS (SELECT 1 FROM %i WHERE actor_reviewer_id = %i.id)'
					. ' LIMIT %d',
					$reviewers,
					$cutoff,
					$this->tables['sessions'],
					$reviewers,
					$this->tables['feedback'],
					$reviewers,
					$this->tables['replies'],
					$reviewers,
					$this->tables['attachments'],
					$reviewers,
					$this->tables['activity'],
					$reviewers,
					self::BATCH_SIZE
				)
			);
			if ( ! is_int( $deleted ) || self::BATCH_SIZE > $deleted || time() >= $deadline ) {
				return;
			}
		}
	}
}
