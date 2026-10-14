<?php
declare(strict_types=1);

namespace Vifee\Delivery\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\Actor;
use Vifee\Domain\Reply;
use Vifee\Domain\Repository\AttachmentRepository;
use Vifee\Domain\Uuid;

final class ReplyPresenter {
	public function __construct(
		private readonly ?AttachmentRepository $attachments = null,
		private readonly ?AttachmentPresenter $attachment_presenter = null
	) {}

	public function present( Reply $reply, ?Actor $actor = null ): array {
		return $this->present_with_attachments( $reply, $actor, $this->present_attachments( $reply ) );
	}

	/**
	 * A thread's replies with one batched attachment query instead of one
	 * query per reply.
	 *
	 * @param Reply[] $replies
	 * @return array[]
	 */
	public function present_many( array $replies, ?Actor $actor = null ): array {
		if ( array() === $replies ) {
			return array();
		}
		$attachments_by_reply = null === $this->attachments
			? array()
			: $this->attachments->list_for_many_reply( array_map( static fn ( Reply $reply ): Uuid => $reply->uuid(), $replies ) );
		return array_map(
			function ( Reply $reply ) use ( $actor, $attachments_by_reply ): array {
				$attachments = $attachments_by_reply[ $reply->uuid()->value() ] ?? array();
				$presented   = null === $this->attachment_presenter
					? array()
					: array_map( fn ( $attachment ): array => $this->attachment_presenter->present( $attachment ), $attachments );
				return $this->present_with_attachments( $reply, $actor, $presented );
			},
			$replies
		);
	}

	private function present_with_attachments( Reply $reply, ?Actor $actor, array $presented_attachments ): array {
		$is_owner = null !== $actor && $actor->identity() === $reply->author_identity();
		$manages  = null !== $actor && $actor->is_manager();
		$data     = array(
			'uuid'         => $reply->uuid()->value(),
			'feedbackUuid' => $reply->feedback_uuid()->value(),
			'content'      => $reply->content(),
			'author'       => array(
				'identity'    => $reply->author_identity(),
				'displayName' => $reply->author_display_name(),
			),
			'permissions'  => array(
				'canEdit'   => $is_owner,
				'canDelete' => $manages || $is_owner,
			),
			'attachments'  => $presented_attachments,
			'createdAt'    => $reply->created_at()->iso8601(),
			'updatedAt'    => $reply->updated_at()->iso8601(),
			'editedAt'     => $reply->edited_at()?->iso8601(),
		);

		/**
		 * Filters the reply payload returned by the REST API.
		 *
		 * Same rule as the feedback payload: nothing private may be added here.
		 *
		 * @param array<string,mixed> $data  Serialised reply.
		 * @param Reply               $reply Source record.
		 * @param Actor|null          $actor Actor the payload is built for.
		 */
		return apply_filters( 'vifee_reply_presenter_data', $data, $reply, $actor );
	}

	private function present_attachments( Reply $reply ): array {
		if ( null === $this->attachments || null === $this->attachment_presenter ) {
			return array();
		}
		return array_map(
			fn ( $attachment ): array => $this->attachment_presenter->present( $attachment ),
			$this->attachments->list_for_reply( $reply->uuid() )
		);
	}
}
