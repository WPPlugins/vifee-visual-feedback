<?php
/**
 * WordPress-backed user directory.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Infrastructure\WordPress;

use Vifee\Domain\UserDirectory;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Maps a registered user id to their mail address, mirroring the validation
 * the dispatcher applies to actor addresses: only users that exist and carry
 * an address `is_email()` accepts resolve at all.
 */
final class WpUserDirectory implements UserDirectory {
	public function email_for( int $user_id ): ?string {
		$user = get_user_by( 'id', $user_id );
		return $user instanceof \WP_User && is_email( $user->user_email ) ? $user->user_email : null;
	}
}
