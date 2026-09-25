<?php
declare(strict_types=1);

namespace Vifee\Domain\Repository;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\Feedback;
use Vifee\Domain\FeedbackChanges;
use Vifee\Domain\Uuid;

interface MutableFeedbackRepository extends FeedbackRepository {
	public function update( Uuid $uuid, int $expected_version, FeedbackChanges $changes ): ?Feedback;
	public function delete( Uuid $uuid ): void;

	/**
	 * Bulk-moves every feedback row from one status key to another — used when a
	 * custom workflow status is deleted. One UPDATE; bumps record_version so
	 * in-flight optimistic edits conflict. Returns the number of rows moved.
	 */
	public function reassign_status( string $from, string $to ): int;

	public function reassign_issue_type( string $from, string $to ): int;

	/**
	 * Reads a row's status under a row-level lock (`SELECT … FOR UPDATE`).
	 * Must be called from inside an open TransactionManager::run() — used to
	 * re-check a precondition (e.g. "is this row still terminal?") atomically
	 * with the delete that follows, so a status change racing the check can no
	 * longer slip through between the check and the write. Null when the row
	 * does not exist.
	 */
	public function lock_status_for_update( Uuid $uuid ): ?string;
}
