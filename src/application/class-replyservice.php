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
use Vifee\Domain\Reply;
use Vifee\Domain\ReplyDraft;
use Vifee\Domain\SecretService;
use Vifee\Domain\Uuid;
use Vifee\Domain\Repository\ActivityWriter;
use Vifee\Domain\Repository\FeedbackRepository;
use Vifee\Domain\Repository\ReplyRepository;
use Vifee\Domain\Repository\TransactionManager;
use Vifee\Domain\Repository\AttachmentRepository;

final class ReplyService {
	use IdempotentCreation;

	public function __construct(
		private readonly ReplyRepository $replies,
		private readonly FeedbackRepository $feedback,
		private readonly TransactionManager $transactions,
		private readonly SecretService $secrets,
		private readonly ?AttachmentRepository $attachments = null,
		private readonly ?ActivityWriter $activity = null
	) {}

	public function create( Actor $actor, Uuid $feedback_uuid, ReplyDraft $draft, string $idempotency_key ): Reply {
		if ( '' === $actor->identity() ) {
			throw new AccessDeniedException( __( 'Authentication is required.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		if ( null === $this->feedback->find( $feedback_uuid ) ) {
			throw new NotFoundException( __( 'Feedback does not exist.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		if ( '' === trim( $idempotency_key ) || 200 < strlen( $idempotency_key ) ) {
			throw new InvalidArgumentException( __( 'Invalid idempotency key.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		$hash = $this->secrets->hash( $idempotency_key );
		return $this->create_idempotently(
			$this->transactions,
			function () use ( $actor, $feedback_uuid, $draft, $hash ): Reply {
				$existing = $this->replies->find_by_idempotency( $actor, $hash );
				if ( null !== $existing ) {
					return $existing;
				}
				$created = $this->replies->create( $feedback_uuid, $draft, $actor, $hash );
				$this->activity?->record( $feedback_uuid, $actor, 'reply_created', array( 'replyUuid' => $created->uuid()->value() ) );
				$attachment_uuids = $draft->attachment_uuids();
				if ( array() !== $attachment_uuids ) {
					AttachmentMix::assert_for_reply( array_filter( array_map( fn ( Uuid $uuid ): ?Attachment => $this->attachments?->find( $uuid ), $attachment_uuids ) ) );
					$this->attachments?->claim_for_reply( $actor, $attachment_uuids, $created->uuid() );
					$this->activity?->record( $feedback_uuid, $actor, 'attachment_added', array( 'count' => count( $attachment_uuids ) ) );
				}
				return $created;
			},
			fn(): ?Reply => $this->replies->find_by_idempotency( $actor, $hash )
		);
	}

	/** @return Reply[] */
	public function list( Uuid $feedback_uuid ): array {
		if ( null === $this->feedback->find( $feedback_uuid ) ) {
			throw new NotFoundException( __( 'Feedback does not exist.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		return $this->replies->list_for_feedback( $feedback_uuid );
	}
}
