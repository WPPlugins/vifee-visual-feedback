<?php
declare(strict_types=1);

namespace Vifee\Application;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use InvalidArgumentException;
use Vifee\Domain\StorageCleanupQueue;
use Vifee\Domain\Uuid;
use Vifee\Domain\Repository\ActivityWriter;
use Vifee\Domain\Repository\AttachmentRepository;
use Vifee\Domain\Repository\MutableFeedbackRepository;
use Vifee\Domain\Repository\ReplyRepository;
use Vifee\Domain\Repository\TransactionManager;

/**
 * Permanently deletes a caller-selected batch of feedback items with the same
 * cascade as {@see FeedbackService::delete()}, minus the actor and authorization
 * layer: the `vifee_purge_feedback` hook has no single acting user.
 *
 * Each uuid is deleted only if its status is still `resolved` or `archived` under
 * a row lock held for the whole transaction, so a concurrent reopen either finished
 * first and is seen, or blocks until commit and finds nothing left to reopen.
 * An already-deleted row and a malformed uuid string are silently skipped.
 */
final class BulkFeedbackPurgeService {
	private const TERMINAL_STATUSES = array( 'resolved', 'archived' );

	public function __construct(
		private readonly MutableFeedbackRepository $feedback,
		private readonly ReplyRepository $replies,
		private readonly AttachmentRepository $attachments,
		private readonly TransactionManager $transactions,
		private readonly ?StorageCleanupQueue $cleanup = null,
		private readonly ?ActivityWriter $activity = null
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
				$status = $this->feedback->lock_status_for_update( $uuid );
				if ( null === $status || ! in_array( $status, self::TERMINAL_STATUSES, true ) ) {
					return;
				}
				$this->activity?->delete_all_for_feedback( $uuid );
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
