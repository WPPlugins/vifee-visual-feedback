<?php
/**
 * GET/PATCH /vifee/v1/admin/tour — per-user coach-mark progress.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Delivery\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Application\TourService;

final class AdminTourController {
	use EnvelopeResponse;
	use ManagerPermission;

	public function __construct( private readonly TourService $service ) {}

	public function register(): void {
		register_rest_route(
			'vifee/v1',
			'/admin/tour',
			array(
				array(
					'methods'             => \WP_REST_Server::READABLE,
					'permission_callback' => array( $this, 'can_administer' ),
					'callback'            => array( $this, 'index' ),
				),
				array(
					'methods'             => \WP_REST_Server::EDITABLE,
					'permission_callback' => array( $this, 'can_administer' ),
					'callback'            => array( $this, 'update' ),
				),
			)
		);
	}

	public function index(): \WP_REST_Response {
		return $this->success( $this->service->view( get_current_user_id() ) );
	}

	public function update( \WP_REST_Request $request ): \WP_REST_Response {
		$params = $request->get_json_params();
		if ( ! is_array( $params ) ) {
			$params = array();
		}
		return $this->success( $this->service->patch( get_current_user_id(), $params ) );
	}
}
