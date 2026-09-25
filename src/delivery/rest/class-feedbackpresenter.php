<?php
declare(strict_types=1);

namespace Vifee\Delivery\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\Actor;
use Vifee\Domain\Feedback;
use Vifee\Domain\Repository\AttachmentRepository;
use Vifee\Domain\Repository\ReplyRepository;

final class FeedbackPresenter {
	public function __construct(
		private readonly ?AttachmentRepository $attachments = null,
		private readonly ?AttachmentPresenter $attachment_presenter = null,
		private readonly ?ReplyRepository $replies = null,
		private readonly ?GuestAccessGuard $guests = null
	) {}

	public function present( Feedback $feedback, ?Actor $actor = null ): array {
		$reply_count = null === $this->replies ? 0 : ( $this->replies->count_for_many_feedback( array( $feedback->uuid() ) )[ $feedback->uuid()->value() ] ?? 0 );
		return $this->present_with_attachments( $feedback, $actor, $this->present_attachments( $feedback ), $reply_count );
	}

	/**
	 * Presents a list of feedback items using a single batched attachment
	 * query and a single batched reply-count query instead of one query per
	 * item (N+1), which previously meant up to 100 extra queries per
	 * `GET /feedback` request. This is also what lets the widget show an
	 * accurate reply count on load, instead of "0 replies" until a thread is
	 * expanded.
	 *
	 * @param Feedback[] $items
	 * @return array[]
	 */
	public function present_many( array $items, ?Actor $actor = null ): array {
		if ( array() === $items ) {
			return array();
		}
		$uuids                    = array_map( fn ( Feedback $feedback ) => $feedback->uuid(), $items );
		$attachments_by_feedback  = null === $this->attachments ? array() : $this->attachments->list_for_many_feedback( $uuids );
		$reply_counts_by_feedback = null === $this->replies ? array() : $this->replies->count_for_many_feedback( $uuids );
		return array_map(
			function ( Feedback $feedback ) use ( $actor, $attachments_by_feedback, $reply_counts_by_feedback ): array {
				$attachments = $attachments_by_feedback[ $feedback->uuid()->value() ] ?? array();
				$presented   = null === $this->attachment_presenter
					? array()
					: array_map( fn ( $attachment ): array => $this->attachment_presenter->present( $attachment ), $attachments );
				$reply_count = $reply_counts_by_feedback[ $feedback->uuid()->value() ] ?? 0;
				return $this->present_with_attachments( $feedback, $actor, $presented, $reply_count );
			},
			$items
		);
	}

	private function present_with_attachments( Feedback $feedback, ?Actor $actor, array $presented_attachments, int $reply_count ): array {
		$can_write = null !== $actor && ( null === $this->guests || null === $this->guests->write_denial( $actor ) );
		$is_owner  = $can_write && $actor->identity() === $feedback->author_identity();
		$manages   = null !== $actor && $actor->is_manager();
		// Emitted with an explicit UTC offset (DATE_RFC3339), never through
		// mysql_to_rfc3339(): the core helper drops the offset, which makes
		// `new Date()` in the admin app parse the value as site-local time.
		$due_raw = $feedback->due_date_utc();
		$due     = null === $due_raw ? null : \DateTimeImmutable::createFromFormat( 'Y-m-d H:i:s', $due_raw, new \DateTimeZone( 'UTC' ) );
		// Same site-time calendar day as LocalAdminFeedbackQuery::present_row()
		// — see review doc §1.4. Present regardless of $manages below so the
		// shape stays stable; the field is simply null whenever dueDate is.
		$due_date_local_day = $due instanceof \DateTimeImmutable ? $due->setTimezone( wp_timezone() )->format( 'Y-m-d' ) : null;
		$data               = array(
			'uuid'            => $feedback->uuid()->value(),
			'page'            => array(
				'canonicalUrl' => $feedback->page()->canonical_url(),
				'pageKey'      => $feedback->page()->key(),
			),
			'anchor'          => $feedback->anchor()->to_array(),
			'content'         => $feedback->content(),
			'status'          => $feedback->status(),
			'priority'        => $feedback->priority(),
			'issueType'       => $feedback->issue_type(),
			// Triage data is managers-only (Constraint: only manage_vifee_feedback
			// may read it); reviewers and guests get a stable null shape.
			'assignee'        => ! $manages || null === $feedback->assignee_wp_user_id() ? null : array( 'id' => $feedback->assignee_wp_user_id() ),
			'dueDate'         => ! $manages || ! $due instanceof \DateTimeImmutable ? null : $due->format( DATE_RFC3339 ),
			'dueDateLocalDay' => ! $manages || null === $due_date_local_day ? null : $due_date_local_day,
			'author'          => array(
				'identity'    => $feedback->author_identity(),
				'displayName' => $feedback->author_display_name(),
			),
			'metadata'        => $this->public_metadata( $feedback->metadata() ),
			'attachments'     => $presented_attachments,
			'replyCount'      => $reply_count,
			'permissions'     => array(
				'canReply'        => $can_write,
				'canEdit'         => $manages || $is_owner,
				'canDelete'       => $manages || $is_owner,
				'canChangeStatus' => $manages || ( null !== $actor && $actor->is_member() ),
			),
			'recordVersion'   => $feedback->record_version(),
			'createdAt'       => $feedback->created_at()->iso8601(),
			'updatedAt'       => $feedback->updated_at()->iso8601(),
		);

		/**
		 * Filters the feedback payload returned by the REST API.
		 *
		 * Add-ons attach their own fields (assignee, due date, mentions) here.
		 * Never add anything derived from a reviewer's private email, a token
		 * hash, a local row id or a filesystem path: this payload reaches every
		 * reviewer who can read the thread.
		 *
		 * @param array<string,mixed> $data     Serialised feedback.
		 * @param Feedback            $feedback Source record.
		 * @param Actor|null          $actor    Actor the payload is built for.
		 */
		return apply_filters( 'vifee_feedback_presenter_data', $data, $feedback, $actor );
	}

	private function present_attachments( Feedback $feedback ): array {
		if ( null === $this->attachments || null === $this->attachment_presenter ) {
			return array();
		}
		return array_map( fn ( $attachment ): array => $this->attachment_presenter->present( $attachment ), $this->attachments->list_for_feedback( $feedback->uuid() ) );
	}

	private function public_metadata( array $metadata ): array {
		return array_intersect_key( $metadata, array_flip( array( 'browser', 'os', 'viewport', 'screen', 'scale', 'errors' ) ) );
	}
}
