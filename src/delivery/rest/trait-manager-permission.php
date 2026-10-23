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

/**
 * Four controllers carried a byte-identical private `can_manage()` and a fifth
 * inlined the same check as a closure in its route registration. Five copies of
 * one authorisation rule is five places to forget when the rule changes.
 */
trait ManagerPermission {
	public function can_manage(): bool {
		return current_user_can( Capabilities::MANAGE_FEEDBACK );
	}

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
