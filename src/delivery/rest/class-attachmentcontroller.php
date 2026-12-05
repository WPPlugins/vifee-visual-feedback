<?php
declare(strict_types=1);

namespace Vifee\Delivery\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Throwable;
use Vifee\Application\AttachmentService;
use Vifee\Application\FeedbackService;
use Vifee\Domain\AttachmentSource;
use Vifee\Domain\Feedback;
use Vifee\Domain\Uuid;
use Vifee\Infrastructure\WordPress\RequestActorResolver;

final class AttachmentController {
	use EnvelopeResponse;

	public function __construct(
		private readonly AttachmentService $service,
		private readonly RequestActorResolver $actors,
		private readonly AttachmentPresenter $presenter,
		private readonly GuestAccessGuard $guests,
		private readonly FeedbackService $feedbacks,
		private readonly array $extension_sources = array()
	) {}

	public function register(): void {
		register_rest_route(
			'vifee/v1',
			'/attachments',
			array(
				'methods'             => \WP_REST_Server::CREATABLE,
				'permission_callback' => array( $this, 'can_mutate' ),
				'callback'            => array( $this, 'upload' ),
			)
		);
		register_rest_route(
			'vifee/v1',
			'/attachments/(?P<uuid>[0-9a-f-]{36})',
			array(
				'methods'             => \WP_REST_Server::DELETABLE,
				'permission_callback' => array( $this, 'can_mutate' ),
				'callback'            => array( $this, 'delete' ),
			)
		);
		register_rest_route(
			'vifee/v1',
			'/attachments/(?P<uuid>[0-9a-f-]{36})/content',
			array(
				'methods'             => \WP_REST_Server::READABLE,
				'permission_callback' => array( $this, 'can_read' ),
				'callback'            => array( $this, 'download' ),
			)
		);
	}

	public function can_read( \WP_REST_Request $request ): bool {
		return null !== $this->actors->resolve( $request );
	}

	public function can_mutate( \WP_REST_Request $request ): bool {
		return null !== $this->actors->resolve( $request, true );
	}

	public function upload( \WP_REST_Request $request ): \WP_REST_Response {
		try {
			$actor        = $this->actors->resolve( $request, true );
			$write_denial = $this->guests->write_denial( $actor );
			if ( null !== $write_denial ) {
				return $write_denial;
			}
			// The widget sends multipart: hosting firewalls (ModSecurity CRS
			// rule 920420) reject a raw image body by its content type alone.
			// A raw body is still accepted from older widgets.
			$file = $request->get_file_params()['file'] ?? null;
			if ( is_array( $file ) ) {
				if ( UPLOAD_ERR_OK !== ( $file['error'] ?? UPLOAD_ERR_NO_FILE ) || ! is_uploaded_file( (string) $file['tmp_name'] ) ) {
					return $this->error( 'invalid_request', __( 'The file could not be uploaded.', 'vifee-visual-feedback' ), 400 );
				}
				$bytes    = (string) file_get_contents( (string) $file['tmp_name'] ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- PHP's own upload temp file, not a remote URL.
				$filename = sanitize_file_name( (string) ( $file['name'] ?? '' ) );
			} else {
				$bytes    = $request->get_body();
				$filename = sanitize_file_name( (string) $request->get_header( 'X-Vifee-Filename' ) );
			}
			$source = (string) $request->get_header( 'X-Vifee-Source' );
			$source = '' !== $source ? AttachmentSource::from_string( $source, $this->extension_sources ) : AttachmentSource::viewport();
			$link   = $this->guests->link_for( $actor );
			/**
			 * Whether this person may upload from this source now, e.g. an
			 * add-on's recording that needs a switch and the link's consent.
			 * Hiding the button in the widget is not enough on its own.
			 *
			 * @param bool                          $allowed
			 * @param string                        $source  Source key, e.g. `viewport` or `replay`.
			 * @param \Vifee\Domain\Actor           $actor
			 * @param \Vifee\Domain\ReviewLink|null $link    The guest's review link, null for signed-in users.
			 */
			if ( ! apply_filters( 'vifee_attachment_source_allowed', true, $source->value(), $actor, $link ) ) {
				return $this->error( 'forbidden', __( 'This kind of attachment is not available here.', 'vifee-visual-feedback' ), 403 );
			}
			$attachment = $this->service->upload(
				$actor,
				$bytes,
				'' !== $filename ? $filename : 'screenshot',
				$source,
				$link?->uuid()->value()
			);
			return $this->success( $this->presenter->present( $attachment ), 201 );
		} catch ( Throwable $error ) {
			return $this->mapped_error( $error );
		}
	}

	public function delete( \WP_REST_Request $request ): \WP_REST_Response {
		try {
			$actor        = $this->actors->resolve( $request, true );
			$write_denial = $this->guests->write_denial( $actor );
			if ( null !== $write_denial ) {
				return $write_denial;
			}
			$this->service->delete_temporary( $actor, Uuid::from_string( $request['uuid'] ) );
			return $this->success( null );
		} catch ( Throwable $error ) {
			return $this->mapped_error( $error );
		}
	}

	/**
	 * Streams the attachment as raw bytes: a hex string inside a JSON envelope
	 * would double the transfer size and hold three copies of the payload in memory.
	 */
	public function download( \WP_REST_Request $request ): \WP_REST_Response {
		try {
			$actor = $this->actors->resolve( $request );
			$uuid  = Uuid::from_string( $request['uuid'] );
			// Content belongs to its parent thread: guest links may pull it
			// only with view rights inside their page scope, and both
			// failures — like a missing parent row — wear the same not-found
			// shape as a missing attachment, so a uuid can never confirm a
			// thread on another page.
			$thread = $this->thread( $uuid );
			$denial = $this->guests->read_denial_response( $actor, $thread?->page()->key() ) ?? $this->guests->item_denial( $actor, $thread, true );
			if ( null !== $denial ) {
				return $denial;
			}
			$result     = $this->service->download( $actor, $uuid );
			$attachment = $result['attachment'];
			nocache_headers();
			status_header( 200 );
			header( 'Content-Type: ' . $attachment->mime_type() );
			header( 'Content-Length: ' . (string) strlen( $result['bytes'] ) );
			header( 'X-Content-Type-Options: nosniff' );
			header( 'Content-Disposition: inline; filename="' . $attachment->uuid()->value() . '"' );
			echo $result['bytes']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- raw binary attachment payload, not HTML.
			exit;
		} catch ( Throwable $error ) {
			return $this->mapped_error( $error );
		}
	}

	private function thread( Uuid $attachment_uuid ): ?Feedback {
		$feedback_uuid = $this->service->parent_feedback_uuid( $attachment_uuid );
		return null === $feedback_uuid ? null : $this->feedbacks->snapshot_of( $feedback_uuid );
	}
}
