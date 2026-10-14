<?php
declare(strict_types=1);

namespace Vifee\Domain\Repository;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\Actor;
use Vifee\Domain\Reply;
use Vifee\Domain\ReplyDraft;
use Vifee\Domain\Uuid;

interface ReplyRepository {
	public function create( Uuid $feedback_uuid, ReplyDraft $draft, Actor $actor, string $idempotency_hash ): Reply;
	public function find_by_idempotency( Actor $actor, string $idempotency_hash ): ?Reply;
	public function find( Uuid $uuid ): ?Reply;
	/** New text; marks the reply as edited. */
	public function update_content( Uuid $uuid, string $content ): Reply;
	public function delete( Uuid $uuid ): void;
	/** @return Reply[] */
	public function list_for_feedback( Uuid $feedback_uuid ): array;
	/**
	 * Batch reply-count lookup so a feedback list can show accurate counts
	 * without loading (or querying) every thread up front.
	 *
	 * @param Uuid[] $feedback_uuids
	 * @return array<string, int> Keyed by feedback UUID string.
	 */
	public function count_for_many_feedback( array $feedback_uuids ): array;

	/** Delete every reply belonging to a feedback thread. */
	public function delete_all_for_feedback( Uuid $feedback_uuid ): void;
}
