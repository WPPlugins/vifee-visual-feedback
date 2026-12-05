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
use Vifee\Domain\Feedback;
use Vifee\Domain\FeedbackChanges;
use Vifee\Domain\FeedbackDraft;
use Vifee\Domain\FeedbackQuery;
use Vifee\Domain\SecretService;
use Vifee\Domain\StorageCleanupQueue;
use Vifee\Domain\Uuid;
use Vifee\Domain\Repository\ActivityWriter;
use Vifee\Domain\Repository\MutableFeedbackRepository;
use Vifee\Domain\Repository\AttachmentRepository;
use Vifee\Domain\Repository\ReplyRepository;
use Vifee\Domain\Repository\TransactionManager;

final class FeedbackService {
	use IdempotentCreation;

	public function __construct(
		private readonly MutableFeedbackRepository $feedback,
		private readonly TransactionManager $transactions,
		private readonly FeedbackAuthorization $authorization,
		private readonly SecretService $secrets,
		private readonly ?AttachmentRepository $attachments = null,
		private readonly ?ActivityWriter $activity = null,
		private readonly ?ReplyRepository $replies = null,
		private readonly ?StorageCleanupQueue $cleanup = null
	) {}

	/**
	 * A repeated Idempotency-Key returns the stored item and false, so the
	 * caller announces only real creations.
	 *
	 * @return array{0: Feedback, 1: bool}
	 */
	public function create_or_replay( Actor $actor, FeedbackDraft $draft, string $idempotency_key ): array {
		$this->authorization->assert_can_create( $actor );
		if ( '' === trim( $idempotency_key ) || strlen( $idempotency_key ) > 200 ) {
			throw new InvalidArgumentException( __( 'Invalid idempotency key.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		$hash = $this->secrets->hash( $idempotency_key );
		return $this->create_idempotently(
			$this->transactions,
			function () use ( $actor, $draft, $hash ): array {
				$existing = $this->feedback->find_by_idempotency( $actor, $hash );
				if ( null !== $existing ) {
					return array( $existing, false );
				}
				$created = $this->feedback->create( $draft, $actor, $hash );
				$this->activity?->record( $created->uuid(), $actor, 'created' );
				$attachment_uuids = $draft->attachment_uuids();
				if ( array() !== $attachment_uuids ) {
					AttachmentMix::assert_for_feedback( array_filter( array_map( fn ( Uuid $uuid ): ?Attachment => $this->attachments?->find( $uuid ), $attachment_uuids ) ) );
					$this->attachments?->claim_for_feedback( $actor, $attachment_uuids, $created->uuid() );
					$this->activity?->record( $created->uuid(), $actor, 'attachment_added', array( 'count' => count( $attachment_uuids ) ) );
				}
				return array( $created, true );
			},
			fn(): ?Feedback => $this->feedback->find_by_idempotency( $actor, $hash )
		);
	}

	public function update( Actor $actor, Uuid $uuid, int $expected_version, FeedbackChanges $changes, ?Feedback $current = null ): Feedback {
		$current ??= $this->feedback->find( $uuid );
		if ( null === $current ) {
			throw new NotFoundException( __( 'Feedback does not exist.', 'vifee-visual-feedback' ) ); } // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		$this->authorization->assert_can_update( $actor, $current, $changes );
		return $this->apply( $actor, $uuid, $expected_version, $changes, $current );
	}

	/**
	 * A status change an add-on makes on a guest's behalf (e.g. a client
	 * portal). Guests may not change status through the REST API, so the
	 * caller is the gate; this only refuses anything beyond the status.
	 */
	public function change_status_on_behalf( Actor $actor, Uuid $uuid, int $expected_version, FeedbackChanges $changes ): Feedback {
		if ( ! $changes->changes_status() || null !== $changes->content() || null !== $changes->priority() || null !== $changes->issue_type() || $changes->changes_assignment() ) {
			throw new InvalidArgumentException( 'Only the status can be changed on behalf of a guest.' );
		}
		$current = $this->feedback->find( $uuid );
		if ( null === $current ) {
			throw new NotFoundException( __( 'Feedback does not exist.', 'vifee-visual-feedback' ) ); } // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		return $this->apply( $actor, $uuid, $expected_version, $changes, $current );
	}

	private function apply( Actor $actor, Uuid $uuid, int $expected_version, FeedbackChanges $changes, Feedback $current ): Feedback {
		return $this->transactions->run(
			function () use ( $actor, $uuid, $expected_version, $changes, $current ): Feedback {
				// The permission checks ran against $current: refuse when it is not the version being written.
				$updated = $current->record_version() !== $expected_version ? null : $this->feedback->update( $uuid, $expected_version, $changes );
				if ( null === $updated ) {
					throw new ConflictException( __( 'Feedback has changed.', 'vifee-visual-feedback' ) ); } // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
				$this->record_update_activity( $actor, $uuid, $current, $changes );
				return $updated;
			}
		);
	}

	public function delete( Actor $actor, Uuid $uuid, ?Feedback $current = null ): void {
		$current ??= $this->feedback->find( $uuid );
		if ( null === $current ) {
			throw new NotFoundException( __( 'Feedback does not exist.', 'vifee-visual-feedback' ) ); } // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		$this->authorization->assert_can_delete( $actor, $current );
		$storage_keys = array();
		$this->transactions->run(
			function () use ( $actor, $uuid, &$storage_keys ): void {
				// Checked under the thread lock, so a reply posted meanwhile cannot be deleted unseen.
				$this->feedback->lock_status_for_update( $uuid );
				if ( ! $actor->is_manager() && 0 < ( $this->replies?->count_for_many_feedback( array( $uuid ) )[ $uuid->value() ] ?? 0 ) ) {
					throw new AccessDeniedException( __( 'Feedback with replies can only be deleted by the team.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
				}
				// Cascade children BEFORE the parent row goes: replies, their
				// attachments, the thread's own screenshots and its history must
				// not outlive the thread as orphans (rows AND the binary files
				// they point at — screenshots are personal data). The activity
				// table has no foreign key and nothing reads a deleted thread's log.
				$this->activity?->delete_all_for_feedback( $uuid );
				$storage_keys = $this->attachments?->delete_all_for_feedback( $uuid ) ?? array();
				$this->replies?->delete_all_for_feedback( $uuid );
				$this->feedback->delete( $uuid );
			}
		);
		// Files go only after a successful commit; failures stay queued for
		// daily maintenance instead of stranding rows that point at nothing.
		if ( array() !== $storage_keys && null !== $this->cleanup ) {
			$this->cleanup->enqueue( $storage_keys );
			$this->cleanup->flush();
		}
	}

	private function record_update_activity( Actor $actor, Uuid $uuid, Feedback $previous, FeedbackChanges $changes ): void {
		if ( null === $this->activity ) {
			return;
		}
		if ( null !== $changes->content() && $changes->content() !== $previous->content() ) {
			$this->activity->record( $uuid, $actor, 'content_updated' );
		}
		if ( null !== $changes->status() && $changes->status() !== $previous->status() ) {
			$this->activity->record(
				$uuid,
				$actor,
				'status_changed',
				array(
					'from' => $previous->status(),
					'to'   => $changes->status(),
				)
			);
		}
		if ( null !== $changes->priority() && $changes->priority() !== $previous->priority() ) {
			$this->activity->record(
				$uuid,
				$actor,
				'priority_changed',
				array(
					'from' => $previous->priority(),
					'to'   => $changes->priority(),
				)
			);
		}
		if ( null !== $changes->issue_type() && $changes->issue_type() !== $previous->issue_type() ) {
			$this->activity->record(
				$uuid,
				$actor,
				'issue_type_changed',
				array(
					'from' => $previous->issue_type(),
					'to'   => $changes->issue_type(),
				)
			);
		}
		// Assignment events fire only when a requested value (or explicit
		// clear) actually moves the stored one; re-sending the current
		// assignee or due date is silent, like unchanged status above.
		$assignment_effective = $this->assignment_effective( $changes, $previous );
		if ( $assignment_effective !== $previous->assignee_wp_user_id() ) {
			$this->activity->record(
				$uuid,
				$actor,
				'assignee_changed',
				array( 'to' => $assignment_effective )
			);
		}
		$duedate_effective = $this->duedate_effective( $changes, $previous );
		if ( $duedate_effective !== $previous->due_date_utc() ) {
			$this->activity->record(
				$uuid,
				$actor,
				'due_date_changed',
				array( 'to' => $duedate_effective )
			);
		}
	}

	private function assignment_effective( FeedbackChanges $changes, Feedback $previous ): ?int {
		return $changes->assignee_wp_user_id() ?? ( $changes->clears_assignee() ? null : $previous->assignee_wp_user_id() );
	}

	private function duedate_effective( FeedbackChanges $changes, Feedback $previous ): ?string {
		return $changes->due_date_utc() ?? ( $changes->clears_due_date() ? null : $previous->due_date_utc() );
	}

	public function search( FeedbackQuery $query ): array {
		return $this->feedback->search( $query );
	}

	/**
	 * Read-only copy of one feedback row for callers that need the pre-change
	 * state around a mutation — the update event fires after commit, when the
	 * previous assignee can no longer be derived from storage. Null means the
	 * row does not exist; callers pass the result straight back into update()
	 * or delete() so one PATCH costs one read, not four.
	 */
	public function snapshot_of( Uuid $uuid ): ?Feedback {
		return $this->feedback->find( $uuid );
	}
}
