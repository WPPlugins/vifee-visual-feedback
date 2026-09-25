<?php
/**
 * Manager REST endpoints for plugin settings.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Delivery\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Application\AdminSettingsService;

final class AdminSettingsController {
	use EnvelopeResponse;
	use ManagerPermission;

	public function __construct( private readonly AdminSettingsService $service ) {}

	public function register(): void {
		register_rest_route(
			'vifee/v1',
			'/admin/settings',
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
		return $this->success( $this->service->all() );
	}

	/**
	 * The PATCH body is the raw JSON document (nested general/notifications/
	 * onboarding sections); unknown keys are ignored by the service's
	 * whitelist. Validation errors go out as a 400 envelope carrying the
	 * per-field map in meta.errors.
	 */
	public function update( \WP_REST_Request $request ): \WP_REST_Response {
		$params = $request->get_json_params();
		if ( ! is_array( $params ) ) {
			$params = array();
		}
		$result = $this->service->patch( $params );
		if ( ! empty( $result['errors'] ) ) {
			return $this->error( 'validation_failed', __( 'Some settings were not valid.', 'vifee-visual-feedback' ), 400, array( 'errors' => $result['errors'] ) );
		}
		return $this->success( $result['view'] );
	}
}
