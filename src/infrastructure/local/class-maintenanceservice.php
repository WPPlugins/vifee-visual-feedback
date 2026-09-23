<?php
/**
 * Daily retention sweep for expired sessions, stale temporary uploads and the
 * deferred file-deletion queue.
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

	public function __construct(
		private readonly \wpdb $wpdb,
		private readonly array $tables,
		private readonly ?BinaryStorage $storage = null
	) {}

	public function run(): void {
		$deadline = time() + self::TIME_BUDGET;
		$this->purge_expired_sessions( $deadline );
		$this->purge_long_expired_links();
		if ( null !== $this->storage ) {
			( new LegacyAnchorResetMigration( $this->wpdb, $this->tables, $this->storage ) )->retry_cleanup();
		}
		$this->purge_stale_temporary_attachments( $deadline );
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
		$wpdb->query( $wpdb->prepare( 'DELETE FROM %i WHERE expires_at_utc < %s', $this->tables['review_links'], $cutoff ) );
	}

	private function purge_stale_temporary_attachments( int $deadline ): void {
		$wpdb   = $this->wpdb;
		$cutoff = gmdate( 'Y-m-d H:i:s', time() - DAY_IN_SECONDS );
		for ( $batch = 0; $batch < self::MAX_BATCHES; $batch++ ) {
			if ( null === $this->storage ) {
				$deleted = $wpdb->query(
					$wpdb->prepare(
						'DELETE FROM %i WHERE state = %s AND created_at_utc < %s LIMIT %d',
						$this->tables['attachments'],
						'temporary',
						$cutoff,
						self::BATCH_SIZE
					)
				);
				if ( ! is_int( $deleted ) || self::BATCH_SIZE > $deleted || time() >= $deadline ) {
					return;
				}
				continue;
			}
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
			foreach ( $rows as $row ) {
				try {
					$this->storage->delete( (string) $row['storage_key'] );
				} catch ( \Throwable ) { // phpcs:ignore Squiz.Commenting -- a stuck file must not block the rest of the sweep; row stays and retries tomorrow.
					continue;
				}
				$wpdb->delete( $this->tables['attachments'], array( 'id' => (int) $row['id'] ), array( '%d' ) );
				++$removed;
			}
			// Nothing removed means the same stuck rows would be re-selected forever.
			if ( 0 === $removed || self::BATCH_SIZE > count( $rows ) || time() >= $deadline ) {
				return;
			}
		}
	}
}
