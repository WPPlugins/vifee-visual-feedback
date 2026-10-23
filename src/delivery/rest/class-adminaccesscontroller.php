<?php
/**
 * Administrator REST endpoints for Settings → Access.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Delivery\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Infrastructure\WordPress\AccessSettings;

final class AdminAccessController {
	use EnvelopeResponse;
	use ManagerPermission;

	public function __construct( private readonly AccessSettings $access ) {}

	public function register(): void {
		register_rest_route(
			'vifee/v1',
			'/admin/access',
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
		register_rest_route(
			'vifee/v1',
			'/admin/access/users',
			array(
				'methods'             => \WP_REST_Server::READABLE,
				'permission_callback' => array( $this, 'can_administer' ),
				'callback'            => array( $this, 'search' ),
			)
		);
	}

	public function index(): \WP_REST_Response {
		return $this->success(
			array(
				'roles'          => $this->access->roles(),
				'people'         => $this->access->people(),
				'administrators' => $this->access->administrators(),
			)
		);
	}

	public function update( \WP_REST_Request $request ): \WP_REST_Response {
		$params   = $request->get_json_params();
		$admins   = is_array( $params['administrators'] ?? null ) ? $params['administrators'] : array();
		$fallback = is_string( $params['adminDefault'] ?? null ) ? $params['adminDefault'] : null;
		if ( array() !== $admins || null !== $fallback ) {
			try {
				$this->access->save_administrators( $admins, $fallback );
			} catch ( \InvalidArgumentException $error ) {
				$messages = array(
					'last_owner'        => __( 'At least one owner is needed.', 'vifee-visual-feedback' ),
					'not_administrator' => __( 'Only administrators of this site can be owners or get an administrator level.', 'vifee-visual-feedback' ),
				);
				return $this->error( $error->getMessage(), $messages[ $error->getMessage() ] ?? __( 'Unknown access level.', 'vifee-visual-feedback' ), 400 );
			}
		}
		$roles = is_array( $params['roles'] ?? null ) ? $params['roles'] : null;
		if ( null !== $roles ) {
			$this->access->set_client_roles( array_values( array_filter( $roles, 'is_string' ) ) );
		}
		foreach ( is_array( $params['people'] ?? null ) ? $params['people'] : array() as $user_id => $level ) {
			if ( is_string( $level ) ) {
				$this->access->set_level( (int) $user_id, $level );
			}
		}
		return $this->index();
	}

	public function search( \WP_REST_Request $request ): \WP_REST_Response {
		$term = trim( sanitize_text_field( (string) $request->get_param( 'search' ) ) );
		return $this->success( mb_strlen( $term ) < 2 ? array() : $this->access->search( $term ) );
	}
}
