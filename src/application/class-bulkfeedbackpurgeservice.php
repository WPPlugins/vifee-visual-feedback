<?php
declare(strict_types=1);

namespace Vifee\Application;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use InvalidArgumentException;
use Vifee\Domain\StorageCleanupQueue;
use Vifee\Domain\Uuid;
use Vifee\Domain\Repository\AttachmentRepository;
use Vifee\Domain\Repository\MutableFeedbackRepository;
use Vifee\Domain\Repository\ReplyRepository;
use Vifee\Domain\Repository\TransactionManager;

/**
 * Permanently deletes a caller-selected batch of feedback items, cascading
 * replies, attachment rows and the private screenshot files — the same
 * cascade {@see FeedbackService::delete()} runs, minus the actor /
 * authorization / activity layer (this is a bulk server-side operation with
 * no single acting user, driven by the `vifee_purge_feedback` hook).
 *
 * Each uuid is deleted ONLY if the row still exists and its current status is
 * `resolved` or `archived`, checked under a row lock held for the same
 * transaction as the delete (lock_status_for_update()) — not a plain read
 * beforehand — so a status change racing the check (e.g. a manager reopening
 * the item) can no longer slip through between the check and the cascade.
 * An already-deleted row and a malformed uuid string are silently skipped.
 */
final class BulkFeedbackPurgeService {
	private const TERMINAL_STATUSES = array( 'resolved', 'archived' );

	public function __construct(
		private readonly MutableFeedbackRepository $feedback,
		private readonly ReplyRepository $replies,
		private readonly AttachmentRepository $attachments,
		private readonly TransactionManager $transactions,
		private readonly ?StorageCleanupQueue $cleanup = null
	) {}

	/**
	 * @param list<string> $uuids Feedback UUIDs to purge.
	 * @return list<string> UUIDs actually deleted.
	 */
	public function purge( array $uuids ): array {
		$purged = array();
		foreach ( $uuids as $raw ) {
			try {
				$uuid = Uuid::from_string( (string) $raw );
			} catch ( InvalidArgumentException ) {
				continue;
			}
			if ( $this->purge_one( $uuid ) ) {
				$purged[] = $uuid->value();
			}
		}
		return $purged;
	}

	private function purge_one( Uuid $uuid ): bool {
		$storage_keys = array();
		$purged       = false;
		$this->transactions->run(
			function () use ( $uuid, &$storage_keys, &$purged ): void {
				// Checked and deleted under the SAME transaction and the SAME
				// row lock: children are only cascaded once the lock confirms
				// the row is still terminal, so a concurrent reopen either
				// completes entirely before this transaction's lock read (and
				// is seen), or blocks until this transaction commits or rolls
				// back (and then finds nothing left to reopen).
				$status = $this->feedback->lock_status_for_update( $uuid );
				if ( null === $status || ! in_array( $status, self::TERMINAL_STATUSES, true ) ) {
					return;
				}
				$storage_keys = $this->attachments->delete_all_for_feedback( $uuid );
				$this->replies->delete_all_for_feedback( $uuid );
				$this->feedback->delete( $uuid );
				$purged = true;
			}
		);

		if ( $purged && array() !== $storage_keys && null !== $this->cleanup ) {
			$this->cleanup->enqueue( $storage_keys );
			$this->cleanup->flush();
		}
		return $purged;
	}
}
