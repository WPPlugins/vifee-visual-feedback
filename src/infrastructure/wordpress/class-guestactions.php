<?php
declare(strict_types=1);

namespace Vifee\Infrastructure\WordPress;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Closure;
use InvalidArgumentException;
use Vifee\Application\FeedbackService;
use Vifee\Application\NotFoundException;
use Vifee\Application\ReplyService;
use Vifee\Delivery\Rest\DomainEvent;
use Vifee\Domain\Actor;
use Vifee\Domain\BinaryStorage;
use Vifee\Domain\Feedback;
use Vifee\Domain\FeedbackChanges;
use Vifee\Domain\Reply;
use Vifee\Domain\ReplyDraft;
use Vifee\Domain\Repository\AttachmentRepository;
use Vifee\Domain\Repository\TransactionManager;
use Vifee\Domain\Repository\WorkflowRepository;
use Vifee\Domain\Reviewer;
use Vifee\Domain\Uuid;
use Vifee\Domain\WorkflowKeys;
use Vifee\Infrastructure\Local\LocalReviewerRepository;

/**
 * PHP API for add-ons that act for a named guest outside the widget, e.g. a
 * client portal. Reached through the `vifee_guest_actions` filter; nothing
 * here is exposed over HTTP, so the add-on is responsible for deciding who
 * may call it.
 */
final class GuestActions {

	use DomainEvent;

	/** @param Closure(string, string, list<string>): int $mailer Sends a guest message by reviewer identity. */
	public function __construct(
		private readonly FeedbackService $feedback,
		private readonly ReplyService $replies,
		private readonly LocalReviewerRepository $reviewers,
		private readonly AttachmentRepository $attachments,
		private readonly BinaryStorage $storage,
		private readonly WorkflowKeys $workflow,
		private readonly Closure $mailer,
		private readonly TransactionManager $transactions
	) {}

	/**
	 * A guest acting on an add-on's own page, e.g. a client portal. The same
	 * $key always gives the same guest, and nobody else's guest record is
	 * reused for it, whatever email they typed: a typed address proves nothing.
	 * The add-on picks a $key only that person can repeat (e.g. a hash of the
	 * link, a secret kept in their browser and the email).
	 */
	public function portal_actor( string $key, string $name, string $email ): Actor {
		$email = sanitize_email( $email );
		if ( '' === $key || ! is_email( $email ) ) {
			throw new InvalidArgumentException( 'A key and a valid email address are required.' );
		}
		$uuid     = Uuid::named( 'portal:' . $key );
		$reviewer = $this->reviewers->find( $uuid );
		if ( null === $reviewer ) {
			$reviewer = new Reviewer( $uuid, $name, $email );
			$this->reviewers->save( $reviewer );
		}
		return $reviewer->public_actor();
	}


	/** A person in an external tool (e.g. a Trello board member) acting with the team's rights. */
	public function integration_actor( string $source, string $external_id, string $name ): Actor {
		$reviewer = Reviewer::for_integration( $source, $external_id, $name );
		if ( null === $this->reviewers->find( $reviewer->uuid() ) ) {
			$this->reviewers->save( $reviewer );
		}
		return $reviewer->integration_actor();
	}

	public function feedback( string $feedback_uuid ): ?Feedback {
		return $this->feedback->snapshot_of( Uuid::from_string( $feedback_uuid ) );
	}

	/** @return list<string> Attachments of a feedback item, or of one of its replies. */
	public function attachment_uuids( string $feedback_uuid, ?string $reply_uuid = null ): array {
		$files = null === $reply_uuid
			? $this->attachments->list_for_feedback( Uuid::from_string( $feedback_uuid ) )
			: $this->attachments->list_for_reply( Uuid::from_string( $reply_uuid ) );
		return array_values( array_map( static fn ( $file ): string => $file->uuid()->value(), $files ) );
	}

	public function reply( Actor $actor, string $feedback_uuid, string $content ): Reply {
		$reply = $this->replies->create( $actor, Uuid::from_string( $feedback_uuid ), new ReplyDraft( $content ), wp_generate_uuid4() );
		$this->emit( 'vifee_reply_created', $reply, $actor );
		return $reply;
	}

	public function change_status( Actor $actor, string $feedback_uuid, string $status, int $expected_version ): Feedback {
		return $this->change_status_with_reply( $actor, $feedback_uuid, $status, $expected_version, '' );
	}

	/**
	 * Changes the status and, when $content is not empty, adds the reply in
	 * the same transaction: a stale version leaves both untouched.
	 */
	public function change_status_with_reply( Actor $actor, string $feedback_uuid, string $status, int $expected_version, string $content ): Feedback {
		if ( WorkflowRepository::ARCHIVED_STATUS === $status && ! $actor->is_integration() ) {
			throw new InvalidArgumentException( 'Guests cannot archive feedback.' );
		}
		$uuid             = Uuid::from_string( $feedback_uuid );
		$previous         = $this->feedback->snapshot_of( $uuid );
		$changes          = new FeedbackChanges( null, $status, null, null, null, null, false, false, $this->workflow );
		[ $item, $reply ] = $this->transactions->run(
			fn (): array => array(
				$this->feedback->change_status_on_behalf( $actor, $uuid, $expected_version, $changes ),
				'' === $content ? null : $this->replies->create( $actor, $uuid, new ReplyDraft( $content ), wp_generate_uuid4() ),
			)
		);
		$this->emit( 'vifee_feedback_updated', $item, $changes, $actor, $previous );
		if ( null !== $reply ) {
			$this->emit( 'vifee_reply_created', $reply, $actor );
		}
		return $item;
	}

	/** A reply as it is now (edited or redacted), or null once it is gone. */
	public function find_reply( string $feedback_uuid, string $reply_uuid ): ?Reply {
		try {
			$replies = $this->replies->list( Uuid::from_string( $feedback_uuid ) );
		} catch ( NotFoundException | InvalidArgumentException ) {
			return null;
		}
		foreach ( $replies as $reply ) {
			if ( $reply->uuid()->value() === $reply_uuid ) {
				return $reply;
			}
		}
		return null;
	}

	/** @return array{mime:string,bytes:string}|null A file attached to a feedback item that is not archived. */
	public function attachment( string $attachment_uuid ): ?array {
		$uuid   = Uuid::from_string( $attachment_uuid );
		$parent = $this->attachments->parent_feedback_uuid( $uuid );
		$thread = null === $parent ? null : $this->feedback->snapshot_of( $parent );
		$file   = $this->attachments->find( $uuid );
		if ( null === $thread || null === $file || WorkflowRepository::ARCHIVED_STATUS === $thread->status() ) {
			return null;
		}
		return array(
			'mime'  => $file->mime_type(),
			'bytes' => $this->storage->read( $file->storage_key() ),
		);
	}

	/**
	 * @param list<string> $lines
	 * @return int Messages sent: 0 when notifications are off or the guest unsubscribed.
	 */
	public function mail( Actor $actor, string $title, array $lines ): int {
		return ( $this->mailer )( $actor->identity(), $title, $lines );
	}
}
