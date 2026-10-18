<?php
declare(strict_types=1);

namespace Vifee\Domain\Repository;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\Actor;
use Vifee\Domain\Attachment;
use Vifee\Domain\NormalizedImage;
use Vifee\Domain\Uuid;

interface AttachmentRepository {
	public function create_temporary( Actor $owner, Uuid $uuid, string $storage_key, string $filename, NormalizedImage $image ): Attachment;
	public function find( Uuid $uuid ): ?Attachment;
	public function count_temporary_for( Actor $owner ): int;
	/** Bytes of every stored attachment, temporary or attached. */
	public function stored_bytes(): int;
	public function delete( Uuid $uuid ): void;
	/** @param Uuid[] $uuids */
	public function claim_for_feedback( Actor $owner, array $uuids, Uuid $feedback_uuid ): void;
	/** @param Uuid[] $uuids */
	public function claim_for_reply( Actor $owner, array $uuids, Uuid $reply_uuid ): void;
	/** @return Attachment[] */
	public function list_for_feedback( Uuid $feedback_uuid ): array;
	/** @return Attachment[] */
	public function list_for_reply( Uuid $reply_uuid ): array;
	/**
	 * Batch variant of list_for_feedback() for rendering a list of feedback items
	 * in one query instead of one query per item.
	 *
	 * @param Uuid[] $feedback_uuids
	 * @return array<string, Attachment[]> Keyed by feedback UUID string.
	 */
	public function list_for_many_feedback( array $feedback_uuids ): array;

	/**
	 * Batch variant of list_for_reply() for rendering a thread's replies in
	 * one query instead of one query per reply.
	 *
	 * @param Uuid[] $reply_uuids
	 * @return array<string, Attachment[]> Keyed by reply UUID string.
	 */
	public function list_for_many_reply( array $reply_uuids ): array;

	/**
	 * Delete every attachment belonging to a feedback thread — those attached
	 * to the thread itself AND those attached to any of its replies.
	 *
	 * @return string[] storage keys of the removed rows, so the caller can
	 *                  delete the binary files after its transaction commits.
	 */
	public function delete_all_for_feedback( Uuid $feedback_uuid ): array;

	/** @return string[] storage keys of the reply's removed attachments, for deletion after commit. */
	public function delete_all_for_reply( Uuid $reply_uuid ): array;

	/**
	 * Uuid of the feedback thread an attachment belongs to — directly through
	 * feedback_id or indirectly through its reply's feedback_id. Null while
	 * the blob is temporary/unclaimed (and for orphaned rows).
	 */
	public function parent_feedback_uuid( Uuid $attachment_uuid ): ?Uuid;
}
