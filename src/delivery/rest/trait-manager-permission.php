<?php
/**
 * Shared `permission_callback` for manager-only REST routes.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Delivery\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Infrastructure\WordPress\Capabilities;

trait ManagerPermission {

	public function can_read_board(): bool {
		return current_user_can( Capabilities::READ_FEEDBACK );
	}

	public function can_manage_links(): bool {
		return current_user_can( Capabilities::MANAGE_REVIEW_LINKS );
	}

	public function can_administer(): bool {
		return current_user_can( Capabilities::ADMINISTER );
	}
}
