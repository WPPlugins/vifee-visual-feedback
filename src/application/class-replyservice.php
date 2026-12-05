<?php
declare(strict_types=1);

namespace Vifee\Application;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use InvalidArgumentException;
use Vifee\Domain\Actor;
use Vifee\Domain\Attachment;
use Vifee\Domain\AttachmentMix;
use Vifee\Domain\Mentions;
use Vifee\Domain\Reply;
use Vifee\Domain\ReplyDraft;
use Vifee\Domain\SecretService;
use Vifee\Domain\StorageCleanupQueue;
use Vifee\Domain\Uuid;
use Vifee\Domain\Repository\ActivityWriter;
use Vifee\Domain\Repository\MutableFeedbackRepository;
use Vifee\Domain\Repository\ReplyRepository;
use Vifee\Domain\Repository\TransactionManager;
use Vifee\Domain\Repository\AttachmentRepository;

final class ReplyService {
	use IdempotentCreation;

	public function __construct(
		private readonly ReplyRepository $replies,
		private readonly MutableFeedbackRepository $feedback,
		private readonly TransactionManager $transactions,
		private readonly SecretService $secrets,
		private readonly ?AttachmentRepository $attachments = null,
		private readonly ?ActivityWriter $activity = null,
		private readonly ?StorageCleanupQueue $cleanup = null,
		/** Which mentioned ids the author may keep: fn( list<string> $ids, Actor $author ): array. None without it. */
		private readonly ?\Closure $mentions = null
	) {}

	/** A thread stays readable in one request: beyond this nobody (guest or team) adds to it. */
	public const MAX_REPLIES = 200;

	public function create( Actor $actor, Uuid $feedback_uuid, ReplyDraft $draft, string $idempotency_key ): Reply {
		return $this->create_or_replay( $actor, $feedback_uuid, $draft, $idempotency_key )[0];
	}

	/**
	 * A repeated Idempotency-Key returns the stored reply and false, so the
	 * caller announces only real creations.
	 *
	 * @return array{0: Reply, 1: bool}
	 */
	public function create_or_replay( Actor $actor, Uuid $feedback_uuid, ReplyDraft $draft, string $idempotency_key ): array {
		if ( '' === $actor->identity() ) {
			throw new AccessDeniedException( __( 'Authentication is required.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		if ( null === $this->feedback->find( $feedback_uuid ) ) {
			throw new NotFoundException( __( 'Feedback does not exist.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		if ( '' === trim( $idempotency_key ) || 200 < strlen( $idempotency_key ) ) {
			throw new InvalidArgumentException( __( 'Invalid idempotency key.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		$content = $this->keep_mentions( $actor, $draft->content() );
		if ( $content !== $draft->content() ) {
			$draft = new ReplyDraft( $content, $draft->attachment_uuids() );
		}
		$hash = $this->secrets->hash( $idempotency_key );
		return $this->create_idempotently(
			$this->transactions,
			function () use ( $actor, $feedback_uuid, $draft, $hash ): array {
				// Locked before any plain read: the count below must see replies
				// committed while this request waited, not an older snapshot. The
				// row stays locked until commit, so two replies racing past the
				// count cannot both take the last free place.
				$locked   = null !== $this->feedback->lock_status_for_update( $feedback_uuid );
				$existing = $this->replies->find_by_idempotency( $actor, $hash );
				if ( null !== $existing ) {
					// The key belongs to one reply in one thread; reusing it
					// elsewhere must not resurface that reply (e.g. an archived one).
					if ( $existing->feedback_uuid()->value() !== $feedback_uuid->value() ) {
						throw new ConflictException( __( 'This idempotency key was already used for another thread.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
					}
					return array( $existing, false );
				}
				if ( ! $locked ) {
					throw new NotFoundException( __( 'Feedback does not exist.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
				}
				if ( self::MAX_REPLIES <= ( $this->replies->count_for_many_feedback( array( $feedback_uuid ) )[ $feedback_uuid->value() ] ?? 0 ) ) {
					throw new RateLimitException( __( 'This thread has reached its reply limit.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
				}
				$created = $this->replies->create( $feedback_uuid, $draft, $actor, $hash );
				$this->activity?->record( $feedback_uuid, $actor, 'reply_created', array( 'replyUuid' => $created->uuid()->value() ) );
				$attachment_uuids = $draft->attachment_uuids();
				if ( array() !== $attachment_uuids ) {
					AttachmentMix::assert_for_reply( array_filter( array_map( fn ( Uuid $uuid ): ?Attachment => $this->attachments?->find( $uuid ), $attachment_uuids ) ) );
					$this->attachments?->claim_for_reply( $actor, $attachment_uuids, $created->uuid() );
					$this->activity?->record( $feedback_uuid, $actor, 'attachment_added', array( 'count' => count( $attachment_uuids ) ) );
				}
				return array( $created, true );
			},
			fn(): ?Reply => $this->replies->find_by_idempotency( $actor, $hash )
		);
	}

	/**
	 * Only the author changes a reply, and only its text.
	 *
	 * @return array{0: Reply, 1: Reply} The reply before and after; the same one when the text did not change.
	 */
	public function update( Actor $actor, Uuid $feedback_uuid, Uuid $reply_uuid, string $content ): array {
		$reply = $this->require_reply( $feedback_uuid, $reply_uuid );
		if ( '' === $actor->identity() || $actor->identity() !== $reply->author_identity() ) {
			throw new AccessDeniedException( __( 'Only the author can edit this reply.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		$content = $this->keep_mentions( $actor, ( new ReplyDraft( $content ) )->content() );
		if ( $content === $reply->content() ) {
			return array( $reply, $reply );
		}
		$updated = $this->replies->update_content( $reply_uuid, $content );
		// Who changed it and when; the text before is not kept.
		$this->activity?->record( $feedback_uuid, $actor, 'reply_edited', array( 'replyUuid' => $reply_uuid->value() ) );
		return array( $reply, $updated );
	}

	/** The author or a manager removes a reply for good, with its files; history keeps who did it, not the text. */
	public function delete( Actor $actor, Uuid $feedback_uuid, Uuid $reply_uuid ): Reply {
		$reply = $this->require_reply( $feedback_uuid, $reply_uuid );
		if ( '' === $actor->identity() || ( ! $actor->is_manager() && $actor->identity() !== $reply->author_identity() ) ) {
			throw new AccessDeniedException( __( 'This reply cannot be deleted by this actor.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		$storage_keys = array();
		$this->transactions->run(
			function () use ( $actor, $feedback_uuid, $reply_uuid, &$storage_keys ): void {
				$this->activity?->record( $feedback_uuid, $actor, 'reply_deleted', array( 'replyUuid' => $reply_uuid->value() ) );
				$storage_keys = $this->attachments?->delete_all_for_reply( $reply_uuid ) ?? array();
				$this->replies->delete( $reply_uuid );
			}
		);
		if ( array() !== $storage_keys && null !== $this->cleanup ) {
			$this->cleanup->enqueue( $storage_keys );
			$this->cleanup->flush();
		}
		return $reply;
	}

	/** @return Reply[] */
	public function list( Uuid $feedback_uuid ): array {
		if ( null === $this->feedback->find( $feedback_uuid ) ) {
			throw new NotFoundException( __( 'Feedback does not exist.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		return $this->replies->list_for_feedback( $feedback_uuid );
	}

	private function require_reply( Uuid $feedback_uuid, Uuid $reply_uuid ): Reply {
		$reply = $this->replies->find( $reply_uuid );
		if ( null === $reply || $reply->feedback_uuid()->value() !== $feedback_uuid->value() ) {
			throw new NotFoundException( __( 'Reply does not exist.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		return $reply;
	}

	private function keep_mentions( Actor $actor, string $content ): string {
		$ids = Mentions::ids( $content );
		if ( array() === $ids ) {
			return $content;
		}
		$allowed = null === $this->mentions ? array() : array_map( 'strval', (array) ( $this->mentions )( $ids, $actor ) );
		return Mentions::keep( $content, array_values( array_intersect( $ids, $allowed ) ) );
	}
}
