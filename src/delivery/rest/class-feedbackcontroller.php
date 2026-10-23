<?php
declare(strict_types=1);

namespace Vifee\Delivery\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Throwable;
use Vifee\Application\FeedbackService;
use Vifee\Domain\Actor;
use Vifee\Domain\CommentAnchor;
use Vifee\Domain\FeedbackChanges;
use Vifee\Domain\FeedbackDraft;
use Vifee\Domain\FeedbackQuery;
use Vifee\Domain\PageIdentity;
use Vifee\Domain\Repository\WorkflowRepository;
use Vifee\Domain\Uuid;
use Vifee\Infrastructure\WordPress\RequestActorResolver;

final class FeedbackController {
	use DomainEvent;
	use EnvelopeResponse;

	public function __construct(
		private readonly FeedbackService $service,
		private readonly RequestActorResolver $actors,
		private readonly FeedbackPresenter $presenter,
		private readonly RouteSchemas $schemas,
		private readonly GuestAccessGuard $guests
	) {}

	public function register(): void {
		register_rest_route(
			'vifee/v1',
			'/feedback',
			array(
				array(
					'methods'             => \WP_REST_Server::READABLE,
					'permission_callback' => array( $this, 'can_read' ),
					'callback'            => array( $this, 'search' ),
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
			'/feedback/(?P<uuid>[0-9a-f-]{36})',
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
		return null !== $this->actors->resolve( $request ); }
	public function can_mutate( \WP_REST_Request $request ): bool {
		return null !== $this->actors->resolve( $request, true ); }

	public function search( \WP_REST_Request $request ): \WP_REST_Response {
		$page_key = $request->get_param( 'pageKey' );
		$sort     = $request->get_param( 'sort' );
		try {
			// Normalised exactly like a stored row (PageIdentity::key()), so a
			// widget that sorts a query string or cases a host differently can
			// never miss its own page.
			$requested_page = is_string( $page_key ) && '' !== $page_key ? PageIdentity::key_from_input( $page_key ) : null;
			$actor          = $this->actors->resolve( $request );
			// Guest read gate: a link without view rights yields an empty
			// result set — authenticated but blind, never an error shape that
			// would distinguish rights from emptiness.
			$link = $this->guests->link_for( $actor );
			if ( null !== $link && ! $link->allows_view() ) {
				return $this->success( $this->presenter->present_many( array(), $actor ) );
			}
			// Mandatory page scope: the link's page adds a hard predicate; a
			// scoped guest filtering another page simply gets the empty set
			// their contradictory filter deserves.
			$scope = $this->guests->page_scope( $actor );
			if ( null !== $scope && null !== $requested_page && $requested_page !== $scope ) {
				return $this->success( $this->presenter->present_many( array(), $actor ) );
			}
			$widget_statuses = array_values( array_diff( $this->schemas->status_keys(), array( WorkflowRepository::ARCHIVED_STATUS ) ) );
			$statuses        = $this->enum_params( (array) $request->get_param( 'status' ), $widget_statuses );
			if ( array() === $statuses && array() !== (array) $request->get_param( 'status' ) ) {
				return $this->success( $this->presenter->present_many( array(), $actor ) );
			}
			/**
			 * Narrows what a review-link guest sees in the widget. Return a
			 * `uuidSource` descriptor (same shape as vifee_admin_feedback_filters)
			 * to keep only feedback listed in an add-on's table, or null.
			 *
			 * @param array|null      $source Descriptor, null for no narrowing.
			 * @param ReviewLink|null $link   Link behind the guest session; null for managers.
			 */
			$source = null === $link ? null : apply_filters( 'vifee_widget_feedback_source', null, $link );
			$query  = new FeedbackQuery(
				$scope ?? $requested_page,
				array() === $statuses ? $widget_statuses : $statuses,
				$this->enum_params( (array) $request->get_param( 'priority' ), $this->schemas->priority_keys() ),
				$this->enum_params( (array) $request->get_param( 'issueType' ), $this->schemas->issue_type_keys() ),
				in_array( $sort, array( 'newest', 'oldest' ), true ) ? (string) $sort : 'newest',
				self::uuid_source( $source )
			);
			return $this->success( $this->presenter->present_many( $this->service->search( $query ), $actor ) );
		} catch ( Throwable $error ) {
			// A bad sort/filter is the caller's mistake, never a server error.
			return $this->mapped_error( $error );
		}
	}

	/**
	 * @param mixed $source Add-on descriptor.
	 * @return array{op:string,table:string,column:string,where:array<string,scalar>}|null
	 */
	private static function uuid_source( $source ): ?array {
		if ( ! is_array( $source ) || ! is_string( $source['table'] ?? null ) || ! is_string( $source['column'] ?? null ) || '' === $source['table'] || '' === $source['column'] ) {
			return null;
		}
		$where = array();
		foreach ( is_array( $source['where'] ?? null ) ? $source['where'] : array() as $column => $value ) {
			if ( is_string( $column ) && '' !== $column && is_scalar( $value ) ) {
				$where[ $column ] = $value;
			}
		}
		return array(
			'op'     => 'not_in' === ( $source['op'] ?? '' ) ? 'not_in' : 'in',
			'table'  => $source['table'],
			'column' => $source['column'],
			'where'  => $where,
		);
	}

	/** Keep only known enum values, mirroring AdminFeedbackController::allowlist(). */
	private function enum_params( array $values, array $allowed ): array {
		return array_values( array_intersect( array_map( 'strval', $values ), $allowed ) );
	}

	public function create( \WP_REST_Request $request ): \WP_REST_Response {
		$payload = $request->get_json_params();
		$valid   = rest_validate_value_from_schema( $payload, $this->schemas->create_feedback(), 'body' );
		if ( is_wp_error( $valid ) ) {
			return $this->error( 'invalid_request', $valid->get_error_message(), 400 ); }
		try {
			$actor = $this->actors->resolve( $request, true );
			// Guest write gate: a read-only link never reaches the service.
			$write_denial = $this->guests->write_denial( $actor );
			if ( null !== $write_denial ) {
				return $write_denial;
			}
			$draft = new FeedbackDraft( PageIdentity::from_url( $payload['page']['canonicalUrl'] ), CommentAnchor::from_array( $payload['anchor'] ), $payload['content'], $payload['priority'], $payload['issueType'] ?? '', array_map( array( Uuid::class, 'from_string' ), $payload['attachmentUuids'] ?? array() ), $payload['metadata'], $this->schemas->workflow_keys() );
			// The page becomes the team's "Open pin on the page" link, so it
			// must be a page of this site, never an arbitrary host.
			if ( ! $this->on_site( $draft->page() ) ) {
				return $this->error( 'invalid_page', __( 'Feedback must belong to a page of this site.', 'vifee-visual-feedback' ), 400 );
			}
			// A page-scoped link cannot create on another page; the 404 shape
			// mirrors a missing row so nothing about other pages leaks.
			$scope_denial = $this->guests->scope_denial( $actor, $draft->page()->key() );
			if ( null !== $scope_denial ) {
				return $scope_denial;
			}
			[ $created, $is_new ] = $this->service->create_or_replay( $actor, $draft, (string) $request->get_header( 'Idempotency-Key' ) );
			if ( $is_new ) {
				/**
				 * Fires after a feedback item has been created and committed —
				 * once per item, never again for a retried request.
				 *
				 * Fired outside the transaction, so a listener that fails (a mail
				 * server refusing a connection, an integration timing out) can never
				 * roll back the reviewer's feedback.
				 *
				 * @param Feedback $created Newly created feedback.
				 * @param Actor    $actor   Author.
				 */
				$this->emit( 'vifee_feedback_created', $created, $actor );
			}
			return $this->success( $this->presenter->present( $created, $actor ), 201 );
		} catch ( Throwable $error ) {
			return $this->mapped_error( $error ); }
	}

	public function update( \WP_REST_Request $request ): \WP_REST_Response {
		$payload = $request->get_json_params();
		$valid   = rest_validate_value_from_schema( $payload, $this->schemas->update_feedback(), 'body' );
		if ( is_wp_error( $valid ) ) {
			return $this->error( 'invalid_request', $valid->get_error_message(), 400 ); }
		try {
			// Guest gates run before every other authorisation answer here:
			// rights denials are about the link (a read-only guest must never
			// reach the triage-field check), scope denials mask the row.
			$uuid         = Uuid::from_string( $request['uuid'] );
			$actor        = $this->actors->resolve( $request, true );
			$write_denial = $this->guests->write_denial( $actor );
			if ( null !== $write_denial ) {
				return $write_denial;
			}
			$previous     = $this->service->snapshot_of( $uuid );
			$scope_denial = $this->guests->scope_denial( $actor, $previous?->page()->key() ) ?? $this->guests->archived_denial( $actor, $previous );
			if ( null !== $scope_denial ) {
				return $scope_denial;
			}
			// Key presence, not value, expresses intent: only managers may touch
			// the triage fields at all, so a reviewer's `{assignee: 0}` is a 403,
			// not a silent no-op.
			$body       = is_array( $payload ) ? $payload : array();
			$assignment = FeedbackAssignmentInput::parse( $body, $actor->is_manager() );
			$changes    = new FeedbackChanges( $body['content'] ?? null, $body['status'] ?? null, $body['priority'] ?? null, $body['issueType'] ?? null, $assignment->assignee, $assignment->due_date_utc, $assignment->clear_assignee, $assignment->clear_due_date, $this->schemas->workflow_keys() );
			// Missing/garbage If-Match is a CLIENT mistake (428 Precondition
			// Required), not a version conflict (409) — the old `(int) ''`
			// coercion reported every headerless PATCH as "Feedback has
			// changed", sending people debugging the wrong direction.
			// nginx in front of Apache on some hosts (MyDevil) drops If-Match;
			// the widget and the panel send the same version in X-Vifee-Version.
			$if_match = trim( (string) $request->get_header( 'If-Match' ) );
			if ( '' === $if_match ) {
				$if_match = trim( (string) $request->get_header( 'X-Vifee-Version' ) );
			}
			if ( '' === $if_match || ! preg_match( '/^\d+$/', $if_match ) ) {
				return $this->error( 'precondition_required', __( 'An If-Match header with the current recordVersion is required.', 'vifee-visual-feedback' ), 428 );
			}
			$item = $this->service->update( $actor, $uuid, (int) $if_match, $changes, $previous );
			/**
			 * Fires after a feedback item has been updated and committed.
			 *
			 * @param Feedback        $item     Updated feedback.
			 * @param FeedbackChanges $changes  Requested changes.
			 * @param Actor           $actor    Actor performing the change.
			 * @param Feedback|null   $previous State before the change, read
			 *                                       before it committed.
			 */
			$this->emit( 'vifee_feedback_updated', $item, $changes, $actor, $previous );
			return $this->success( $this->presenter->present( $item, $actor ) );
		} catch ( FeedbackFieldException $error ) {
			return $this->error( $error->error_code(), $error->getMessage(), $error->http_status() );
		} catch ( Throwable $error ) {
			return $this->mapped_error( $error ); }
	}

	public function delete( \WP_REST_Request $request ): \WP_REST_Response {
		try {
			$actor        = $this->actors->resolve( $request, true );
			$write_denial = $this->guests->write_denial( $actor );
			if ( null !== $write_denial ) {
				return $write_denial;
			}
			$uuid         = Uuid::from_string( $request['uuid'] );
			$current      = $this->service->snapshot_of( $uuid );
			$scope_denial = $this->guests->scope_denial( $actor, $current?->page()->key() ) ?? $this->guests->archived_denial( $actor, $current );
			if ( null !== $scope_denial ) {
				return $scope_denial;
			}
			$this->service->delete( $actor, $uuid, $current );
			/**
			 * Fires after a feedback item and its thread have been deleted.
			 *
			 * @param string $uuid Deleted feedback UUID.
			 */
			$this->emit( 'vifee_feedback_deleted', $uuid->value() );
			return $this->success( null );
		} catch ( Throwable $error ) {
			return $this->mapped_error( $error ); }
	}

	private function on_site( PageIdentity $page ): bool {
		foreach ( SiteHosts::allowed() as $host ) {
			if ( $page->is_on_host( $host ) ) {
				return true;
			}
		}
		return false;
	}
}
