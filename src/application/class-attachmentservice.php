<?php
declare(strict_types=1);

namespace Vifee\Application;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\Actor;
use Vifee\Domain\Attachment;
use Vifee\Domain\AttachmentSource;
use Vifee\Domain\BinaryStorage;
use Vifee\Domain\FeaturePolicy;
use Vifee\Domain\RateLimiter;
use Vifee\Domain\StorageCleanupQueue;
use Vifee\Domain\Uuid;
use Vifee\Domain\UuidGenerator;
use Vifee\Domain\Repository\AttachmentRepository;

final class AttachmentService {
	private const MAX_PENDING = 10;
	/** Files one review link may add per day, however many sessions it activates. */
	public const UPLOADS_PER_LINK_DAY = 100;
	/** Default ceiling for all stored attachments (bytes); the `vifee_attachment_storage_quota` filter changes it. */
	public const DEFAULT_STORAGE_QUOTA = 1073741824;

	public function __construct(
		private readonly AttachmentRepository $attachments,
		private readonly BinaryStorage $storage,
		private readonly ImageNormalizer $normalizer,
		private readonly UuidGenerator $uuids,
		private readonly RateLimiter $rate_limiter,
		private readonly FeaturePolicy $features,
		private readonly AttachmentSources $sources,
		private readonly int $storage_quota = self::DEFAULT_STORAGE_QUOTA,
		private readonly ?StorageCleanupQueue $cleanup = null
	) {}

	/**
	 * The source decides which capability has to be enabled. Hiding a button in
	 * the widget is a hint, not a boundary — this is the boundary.
	 */
	public function upload( Actor $actor, string $bytes, string $filename, AttachmentSource $source, ?string $quota_key = null ): Attachment {
		$this->assert_authenticated( $actor );
		if ( ! $this->features->enabled( $source->required_capability() ) ) {
			throw new AccessDeniedException( __( 'This attachment source is not available on your plan.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		$this->rate_limiter->assert_allowed( 'attachment_upload', $actor->identity(), 20, 60 );
		if ( null !== $quota_key ) {
			$this->rate_limiter->assert_allowed( 'attachment_upload_link', $quota_key, self::UPLOADS_PER_LINK_DAY, 86400 );
		}
		if ( $this->storage_quota < $this->attachments->stored_bytes() + strlen( $bytes ) ) {
			throw new RateLimitException( __( 'Attachment storage is full. Ask the site team to remove old feedback.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		if ( self::MAX_PENDING <= $this->attachments->count_temporary_for( $actor ) ) {
			throw new RateLimitException( __( 'Too many unsent attachments. Send or remove some first.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		$content = $source->is_image() ? $this->normalizer : ( $this->sources->contents()[ $source->value() ] ?? null );
		if ( null === $content ) {
			throw new \InvalidArgumentException( __( 'Unsupported attachment source.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		$image       = $content->normalize( $bytes );
		$uuid        = $this->uuids->generate();
		$storage_key = $this->uuids->generate()->value();
		$this->storage->put( $storage_key, $image->bytes() );
		try {
			$attachment = $this->attachments->create_temporary( $actor, $uuid, $storage_key, $filename, $image );
		} catch ( \Throwable $error ) {
			$this->storage->delete( $storage_key );
			throw $error;
		}
		// Checked again once the row is in: uploads that raced past the first
		// check all see each other now, and the ones over the quota go.
		if ( $this->storage_quota < $this->attachments->stored_bytes() ) {
			$this->attachments->delete( $uuid );
			$this->storage->delete( $storage_key );
			throw new RateLimitException( __( 'Attachment storage is full. Ask the site team to remove old feedback.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		return $attachment;
	}

	public function delete_temporary( Actor $actor, Uuid $uuid ): void {
		$attachment = $this->require_attachment( $uuid );
		if ( ! $attachment->is_temporary() || ( ! $actor->is_manager() && $actor->identity() !== $attachment->owner_identity() ) ) {
			throw new AccessDeniedException( __( 'Attachment cannot be deleted by this actor.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		// Row first: a failure between the two steps then leaves a queued FILE
		// (retried by daily maintenance) instead of a dangling ROW pointing at
		// a file that no longer exists.
		$this->attachments->delete( $uuid );
		if ( null !== $this->cleanup ) {
			$this->cleanup->enqueue( array( $attachment->storage_key() ) );
			$this->cleanup->flush();
		}
	}

	/** @return array{attachment:Attachment,bytes:string} */
	public function download( Actor $actor, Uuid $uuid ): array {
		$this->assert_authenticated( $actor );
		$attachment = $this->require_attachment( $uuid );
		if ( $attachment->is_temporary() && ! $actor->is_manager() && $actor->identity() !== $attachment->owner_identity() ) {
			throw new AccessDeniedException( __( 'Temporary attachment is private to its owner.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		// Attached files belong to their thread: AttachmentController checks a guest's
		// view rights and page scope. Only the pre-claim window is owner-scoped here.
		return array(
			'attachment' => $attachment,
			'bytes'      => $this->storage->read( $attachment->storage_key() ),
		);
	}

	/**
	 * The feedback thread an attachment hangs on — directly or through its
	 * reply — for callers that scope reads by the parent row's page. Null
	 * while the blob is temporary/unclaimed.
	 */
	public function parent_feedback_uuid( Uuid $attachment ): ?Uuid {
		return $this->attachments->parent_feedback_uuid( $attachment );
	}

	private function require_attachment( Uuid $uuid ): Attachment {
		$attachment = $this->attachments->find( $uuid );
		if ( null === $attachment ) {
			throw new NotFoundException( __( 'Attachment does not exist.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		return $attachment;
	}

	private function assert_authenticated( Actor $actor ): void {
		if ( '' === $actor->identity() ) {
			throw new AccessDeniedException( __( 'Authentication is required.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
	}
}
