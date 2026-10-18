<?php
declare(strict_types=1);

namespace Vifee\Delivery\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Throwable;
use Vifee\Application\FeedbackService;
use Vifee\Application\ReplyService;
use Vifee\Domain\Actor;
use Vifee\Domain\Reply;
use Vifee\Domain\ReplyDraft;
use Vifee\Domain\Uuid;
use Vifee\Infrastructure\WordPress\RequestActorResolver;

final class ReplyController {
	use DomainEvent;
	use EnvelopeResponse;

	public function __construct(
		private readonly ReplyService $service,
		private readonly RequestActorResolver $actors,
		private readonly ReplyPresenter $presenter,
		private readonly RouteSchemas $schemas,
		private readonly FeedbackService $feedbacks,
		private readonly GuestAccessGuard $guests
	) {}

	public function register(): void {
		register_rest_route(
			'vifee/v1',
			'/feedback/(?P<uuid>[0-9a-f-]{36})/replies',
			array(
				array(
					'methods'             => \WP_REST_Server::READABLE,
					'permission_callback' => array( $this, 'can_read' ),
					'callback'            => array( $this, 'list_replies' ),
				),
				array(
					'methods'             => \WP_REST_Server::CREATABLE,
					'permission_callback' => array( $this, 'can_mutate' ),
					'callback'            => array( $this, 'create' ),
				),
			)
		);
		register_rest_route(
			'vifee/v1',
			'/feedback/(?P<uuid>[0-9a-f-]{36})/replies/(?P<reply>[0-9a-f-]{36})',
			array(
				array(
					'methods'             => \WP_REST_Server::EDITABLE,
					'permission_callback' => array( $this, 'can_mutate' ),
					'callback'            => array( $this, 'update' ),
				),
				array(
					'methods'             => \WP_REST_Server::DELETABLE,
					'permission_callback' => array( $this, 'can_mutate' ),
					'callback'            => array( $this, 'delete' ),
				),
			)
		);
	}

	public function can_read( \WP_REST_Request $request ): bool {
		return null !== $this->actors->resolve( $request );
	}

	public function can_mutate( \WP_REST_Request $request ): bool {
		return null !== $this->actors->resolve( $request, true );
	}

	public function list_replies( \WP_REST_Request $request ): \WP_REST_Response {
		try {
			$actor = $this->actors->resolve( $request );
			// A thread's replies are a specific item, not a browsable list: a
			// guest without view rights — or with page scope over another
			// page — gets the same not-found shape as a missing thread, so
			// the response can never confirm the thread exists.
			$thread = $this->feedbacks->snapshot_of( Uuid::from_string( $request['uuid'] ) );
			$denial = $this->guests->read_denial_response( $actor, $thread?->page()->key() ) ?? $this->guests->archived_denial( $actor, $thread );
			if ( null !== $denial ) {
				return $denial;
			}
			return $this->success( $this->presenter->present_many( $this->service->list( Uuid::from_string( $request['uuid'] ) ), $actor ) );
		} catch ( Throwable $error ) {
			return $this->mapped_error( $error );
		}
	}

	public function create( \WP_REST_Request $request ): \WP_REST_Response {
		$payload = $request->get_json_params();
		$valid   = rest_validate_value_from_schema( $payload, $this->schemas->create_reply(), 'body' );
		if ( is_wp_error( $valid ) ) {
			return $this->error( 'invalid_request', $valid->get_error_message(), 400 );
		}
		try {
			$actor  = $this->actors->resolve( $request, true );
			$denial = $this->guests->write_denial( $actor );
			if ( null !== $denial ) {
				return $denial;
			}
			$target = Uuid::from_string( $request['uuid'] );
			// Comment-in-the-dark stays allowed, but only inside the link's
			// page scope; anything else is masked as a missing thread.
			$thread = $this->feedbacks->snapshot_of( $target );
			$denial = $this->guests->scope_denial( $actor, $thread?->page()->key() ) ?? $this->guests->archived_denial( $actor, $thread );
			if ( null !== $denial ) {
				return $denial;
			}
			$draft              = new ReplyDraft(
				$payload['content'],
				array_map( array( Uuid::class, 'from_string' ), $payload['attachmentUuids'] ?? array() )
			);
			[ $reply, $is_new ] = $this->service->create_or_replay(
				$actor,
				$target,
				$draft,
				(string) $request->get_header( 'Idempotency-Key' )
			);
			if ( $is_new ) {
				/**
				 * Fires after a reply has been created and committed — once per
				 * reply, never again for a retried request.
				 *
				 * @param Reply $reply Newly created reply.
				 * @param Actor $actor Author.
				 */
				$this->emit( 'vifee_reply_created', $reply, $actor );
			}
			return $this->success( $this->presenter->present( $reply, $actor ), 201 );
		} catch ( Throwable $error ) {
			return $this->mapped_error( $error );
		}
	}

	public function update( \WP_REST_Request $request ): \WP_REST_Response {
		$payload = $request->get_json_params();
		$valid   = rest_validate_value_from_schema( $payload, $this->schemas->update_reply(), 'body' );
		if ( is_wp_error( $valid ) ) {
			return $this->error( 'invalid_request', $valid->get_error_message(), 400 );
		}
		try {
			$actor  = $this->actors->resolve( $request, true );
			$denial = $this->thread_denial( $request, $actor );
			if ( null !== $denial ) {
				return $denial;
			}
			[ $previous, $reply ] = $this->service->update( $actor, Uuid::from_string( $request['uuid'] ), Uuid::from_string( $request['reply'] ), $payload['content'] );
			if ( $reply !== $previous ) {
				/**
				 * Fires after the author changed a reply's text.
				 *
				 * @param Reply $reply    Reply with the new text.
				 * @param Actor $actor    Author.
				 * @param Reply $previous Reply before the change.
				 */
				$this->emit( 'vifee_reply_updated', $reply, $actor, $previous );
			}
			return $this->success( $this->presenter->present( $reply, $actor ) );
		} catch ( Throwable $error ) {
			return $this->mapped_error( $error );
		}
	}

	public function delete( \WP_REST_Request $request ): \WP_REST_Response {
		try {
			$actor  = $this->actors->resolve( $request, true );
			$denial = $this->thread_denial( $request, $actor );
			if ( null !== $denial ) {
				return $denial;
			}
			$reply = $this->service->delete( $actor, Uuid::from_string( $request['uuid'] ), Uuid::from_string( $request['reply'] ) );
			/**
			 * Fires after a reply and its attachments have been deleted.
			 *
			 * @param Reply $reply Deleted reply.
			 * @param Actor $actor Who deleted it.
			 */
			$this->emit( 'vifee_reply_deleted', $reply, $actor );
			return new \WP_REST_Response( null, 204 );
		} catch ( Throwable $error ) {
			return $this->mapped_error( $error );
		}
	}

	/** Same guards as posting: write rights, the link's page scope, no archived thread. */
	private function thread_denial( \WP_REST_Request $request, ?Actor $actor ): ?\WP_REST_Response {
		$denial = $this->guests->write_denial( $actor );
		if ( null !== $denial ) {
			return $denial;
		}
		$thread = $this->feedbacks->snapshot_of( Uuid::from_string( $request['uuid'] ) );
		return $this->guests->scope_denial( $actor, $thread?->page()->key() ) ?? $this->guests->archived_denial( $actor, $thread );
	}
}
