<?php
declare(strict_types=1);

namespace Vifee\Infrastructure\Local;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use RuntimeException;
use Throwable;
use Vifee\Domain\BinaryStorage;

final class LegacyAnchorResetMigration {
	public function __construct( private readonly \wpdb $wpdb, private readonly array $tables, private readonly BinaryStorage $storage ) {}

	public function run(): void {
		$wpdb = $this->wpdb;
		$wpdb->query( 'START TRANSACTION' );
		try {
			// The storage-key snapshot and the queue write live INSIDE the
			// transaction, so a crash between deleting attachment rows and
			// recording their files can no longer strand the files: either
			// both commit or neither does. Residual window: a file created
			// by a concurrent request after this snapshot but deleted by the
			// DELETE below is orphaned on disk only — no data loss.
			$keys = $wpdb->get_col( $wpdb->prepare( 'SELECT storage_key FROM %i WHERE feedback_id IS NOT NULL OR reply_id IS NOT NULL', $this->tables['attachments'] ) );
			$keys = array_values( array_unique( array_filter( array_map( 'strval', is_array( $keys ) ? $keys : array() ) ) ) );
			// Delegates to the same atomic (GET_LOCK-guarded) merge every other
			// caller uses, instead of duplicating the option read-modify-write
			// here — this call still runs INSIDE the manual transaction below,
			// so its option write rolls back with everything else on failure.
			// The delegated call briefly acquires a MySQL named lock (GET_LOCK)
			// while this transaction is still open; that's safe here because
			// the wait is bounded (~5s, LocalStorageCleanupQueue::LOCK_TIMEOUT_SECS,
			// falling back to running unlocked on timeout) and GET_LOCK causes no
			// implicit commit in InnoDB, so it can't interfere with this
			// transaction's own commit/rollback.
			( new LocalStorageCleanupQueue( $wpdb, $this->storage ) )->enqueue( $keys );
			$this->delete_all( 'activity' );
			$this->delete_linked_attachments();
			$this->delete_all( 'replies' );
			$this->delete_all( 'feedback' );
			$wpdb->query( 'COMMIT' );
		} catch ( Throwable $error ) {
			$wpdb->query( 'ROLLBACK' );
			wp_cache_delete( 'vifee_pending_storage_cleanup', 'options' );
			throw $error;
		}
		$this->retry_cleanup();
	}

	public function retry_cleanup(): void {
		( new LocalStorageCleanupQueue( $this->wpdb, $this->storage ) )->flush();
	}

	private function delete_all( string $key ): void {
		$wpdb   = $this->wpdb;
		$result = $wpdb->query( $wpdb->prepare( 'DELETE FROM %i', $this->tables[ $key ] ) );
		if ( false === $result ) {
			throw new RuntimeException( 'Feedback reset failed.' );
		}
	}

	private function delete_linked_attachments(): void {
		$wpdb   = $this->wpdb;
		$result = $wpdb->query( $wpdb->prepare( 'DELETE FROM %i WHERE feedback_id IS NOT NULL OR reply_id IS NOT NULL', $this->tables['attachments'] ) );
		if ( false === $result ) {
			throw new RuntimeException( 'Attachment reset failed.' );
		}
	}
}
