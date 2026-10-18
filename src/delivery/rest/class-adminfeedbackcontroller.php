<?php
/**
 * REST delivery for the Vifee manager read model.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Delivery\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Application\AdminFeedbackQuery;
use Vifee\Domain\Repository\WorkflowRepository;
use Vifee\Infrastructure\WordPress\Capabilities;

final class AdminFeedbackController {
	use EnvelopeResponse;
	use ManagerPermission;

	private const SORTS = array( 'newest', 'oldest', 'priority_high', 'priority_low' );

	public function __construct(
		private readonly AdminFeedbackQuery $query,
		private readonly ?RouteSchemas $schemas = null
	) {}

	/**
	 * Workflow-derived whitelists (falling back to the free defaults when no
	 * schema was injected): a PRO custom workflow widens the admin filters
	 * automatically instead of being silently filtered away here.
	 *
	 * @return list<string>
	 */
	private function statuses(): array {
		return null !== $this->schemas ? $this->schemas->status_keys() : WorkflowRepository::FIXED_STATUS_KEYS;
	}

	/** @return list<string> */
	private function priorities(): array {
		return null !== $this->schemas ? $this->schemas->priority_keys() : WorkflowRepository::FIXED_PRIORITY_KEYS;
	}

	/** @return list<string> */
	private function issue_types(): array {
		return null !== $this->schemas ? $this->schemas->issue_type_keys() : WorkflowRepository::FIXED_ISSUE_TYPE_KEYS;
	}

	public function register(): void {
		register_rest_route(
			'vifee/v1',
			'/admin/feedback',
			array(
				'methods'             => \WP_REST_Server::READABLE,
				'permission_callback' => array( $this, 'can_read_board' ),
				'callback'            => array( $this, 'search' ),
				'args'                => $this->arguments(),
			)
		);
	}

	public function search( \WP_REST_Request $request ): \WP_REST_Response {
		$per_page = (int) $request->get_param( 'perPage' );
		$filters  = array(
			'q'         => sanitize_text_field( (string) $request->get_param( 'q' ) ),
			'page'      => max( 1, (int) $request->get_param( 'page' ) ),
			'per_page'  => min( 500, max( 1, 0 < $per_page ? $per_page : 20 ) ),
			'status'    => $this->allowlist( $request->get_param( 'status' ), $this->statuses() ),
			'priority'  => $this->allowlist( $request->get_param( 'priority' ), $this->priorities() ),
			'issueType' => $this->allowlist( $request->get_param( 'issueType' ), $this->issue_types() ),
			'author'    => sanitize_text_field( (string) $request->get_param( 'author' ) ),
			'assignee'  => (int) $request->get_param( 'assignee' ),
			'from'      => $this->date( $request->get_param( 'from' ) ),
			'to'        => $this->date( $request->get_param( 'to' ) ),
			'dueFrom'   => $this->date( $request->get_param( 'dueFrom' ) ),
			'dueTo'     => $this->date( $request->get_param( 'dueTo' ) ),
			'sort'      => $this->sort( $request->get_param( 'sort' ) ),
			// Board cards get an excerpt; the drawer loads the full item.
			'excerpt'   => true,
		);

		/**
		 * Filters the manager board's query before it runs.
		 *
		 * An add-on reads its own request parameters here and narrows the board
		 * with them. The one narrowing key this query understands is
		 * `uuidSource`: `array( 'op' => 'in'|'not_in', 'table' => string,
		 * 'column' => string, 'where' => array<string, scalar> )`, which keeps a
		 * row when its uuid is (or is not) listed in that table — evaluated in
		 * SQL, so an add-on never has to ship a set of identifiers over HTTP.
		 *
		 * @param array<string, mixed> $filters Sanitized query filters.
		 * @param \WP_REST_Request     $request Incoming request.
		 */
		$triage = current_user_can( Capabilities::MANAGE_FEEDBACK );
		if ( ! $triage ) {
			$filters['assignee'] = 0;
			$filters['dueFrom']  = '';
			$filters['dueTo']    = '';
		}
		$filters = apply_filters( 'vifee_admin_feedback_filters', $filters, $request );
		$result  = $this->query->execute( is_array( $filters ) ? $filters : array() );

		/**
		 * Filters the manager board rows before they are returned.
		 *
		 * An add-on attaches its own per-item data under `extensions.<name>`,
		 * one batched lookup for the whole page. The admin bundle passes
		 * `extensions` through untouched.
		 *
		 * @param list<array<string, mixed>> $items Presented rows.
		 */
		$items           = apply_filters( 'vifee_admin_feedback_items', $result['items'] );
		$result['items'] = is_array( $items ) ? array_values( $items ) : $result['items'];
		if ( ! $triage ) {
			$result['items'] = array_map(
				static fn ( array $item ): array => array_merge(
					$item,
					array(
						'assignee'        => null,
						'dueDateUtc'      => null,
						'dueDateLocalDay' => null,
					)
				),
				$result['items']
			);
		}

		return $this->success( $result['items'], 200, array_diff_key( $result, array( 'items' => true ) ) );
	}

	/** @return array<string, array<string, mixed>> */
	private function arguments(): array {
		return array(
			'q'         => array( 'type' => 'string' ),
			'page'      => array(
				'type'    => 'integer',
				'minimum' => 1,
				'default' => 1,
			),
			'perPage'   => array(
				'type'    => 'integer',
				'minimum' => 1,
				'maximum' => 500,
				'default' => 20,
			),
			'status'    => array( 'type' => array( 'string', 'array' ) ),
			'priority'  => array( 'type' => array( 'string', 'array' ) ),
			'issueType' => array( 'type' => array( 'string', 'array' ) ),
			'author'    => array(
				'type'      => 'string',
				'maxLength' => 36,
			),
			'assignee'  => array(
				'type'    => 'integer',
				'minimum' => 0,
			),
			'from'      => array(
				'type'   => 'string',
				'format' => 'date',
			),
			'to'        => array(
				'type'   => 'string',
				'format' => 'date',
			),
			'dueFrom'   => array(
				'type'   => 'string',
				'format' => 'date',
			),
			'dueTo'     => array(
				'type'   => 'string',
				'format' => 'date',
			),
			'sort'      => array(
				'type'    => 'string',
				'enum'    => self::SORTS,
				'default' => 'newest',
			),
		);
	}

	/** @param list<string> $allowed */
	private function allowlist( mixed $value, array $allowed ): array {
		$values = is_array( $value ) ? $value : explode( ',', (string) $value );
		$values = array_map( 'sanitize_key', $values );
		return array_values( array_intersect( array_unique( $values ), $allowed ) );
	}

	/** Site-timezone day boundaries are resolved by LocalAdminFeedbackQuery::boundary(). */
	private function date( mixed $value ): string {
		$value = (string) $value;
		return 1 === preg_match( '/^(\d{4})-(\d{2})-(\d{2})$/', $value, $ymd ) && checkdate( (int) $ymd[2], (int) $ymd[3], (int) $ymd[1] ) ? $value : '';
	}

	private function sort( mixed $value ): string {
		$value = sanitize_key( (string) $value );
		return in_array( $value, self::SORTS, true ) ? $value : 'newest';
	}
}
