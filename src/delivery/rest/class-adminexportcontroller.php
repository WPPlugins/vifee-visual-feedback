<?php
/**
 * Manager REST endpoint streaming feedback exports.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Delivery\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Application\ExportQuery;
use Vifee\Application\ExportService;

final class AdminExportController {
	use ManagerPermission;

	public function __construct(
		private readonly ExportService $service,
		private readonly RouteSchemas $schemas
	) {}

	public function register(): void {
		register_rest_route(
			'vifee/v1',
			'/admin/export',
			array(
				'methods'             => \WP_REST_Server::CREATABLE,
				'permission_callback' => array( $this, 'can_administer' ),
				'callback'            => array( $this, 'export' ),
				'args'                => array(
					'format'    => array(
						'type'    => 'string',
						'enum'    => array( 'csv', 'json' ),
						'default' => 'csv',
					),
					'status'    => array(
						'type' => 'array',
					),
					'priority'  => array(
						'type' => 'array',
					),
					'issueType' => array(
						'type' => 'array',
					),
					'from'      => array(
						'type' => 'string',
					),
					'to'        => array(
						'type' => 'string',
					),
				),
			)
		);
	}

	/**
	 * Deliberately NOT a JSON envelope: the response body is the raw export
	 * file itself (same bytes as the legacy admin-post download), because a
	 * browser download must start streaming immediately instead of waiting
	 * for a full in-memory payload.
	 */
	public function export( \WP_REST_Request $request ): void {
		$query  = ExportQuery::from_request( $this->params( $request ), $this->schemas, wp_timezone() );
		$format = 'json' === $request->get_param( 'format' ) ? 'json' : 'csv';
		$stream = fopen( 'php://output', 'wb' );
		if ( false === $stream ) {
			status_header( 500 );
			exit;
		}
		nocache_headers();
		header( 'Content-Disposition: attachment; filename="vifee-export-' . gmdate( 'Y-m-d' ) . '.' . $format . '"' );
		header( 'Content-Type: ' . ( 'json' === $format ? 'application/json; charset=utf-8' : 'text/csv; charset=utf-8' ) );
		if ( 'json' === $format ) {
			$this->service->stream_json( $query->to_filters(), $stream );
		} else {
			$this->service->stream_csv( $query->to_filters(), $stream );
		}
		fclose( $stream ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose -- closes the live php://output HTTP stream opened above, same pattern as the legacy admin-post handler.
		exit;
	}

	/** @return array<string,mixed> */
	private function params( \WP_REST_Request $request ): array {
		return array(
			'status'    => (array) $request->get_param( 'status' ),
			'priority'  => (array) $request->get_param( 'priority' ),
			'issueType' => (array) $request->get_param( 'issueType' ),
			'from'      => (string) $request->get_param( 'from' ),
			'to'        => (string) $request->get_param( 'to' ),
		);
	}
}
