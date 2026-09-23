<?php
/**
 * Registered-user directory.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Kept behind an interface so the notification rules can resolve assignees
 * without dragging WordPress user lookups into the application layer. An
 * unresolvable user is reported as null, never as an exception: a deleted
 * account must not turn a successful assignment into an error.
 */
interface UserDirectory {
	/**
	 * @param int $user_id Registered user id.
	 * @return string|null Valid mail address, or null when the user does not
	 *                     exist or carries no usable address.
	 */
	public function email_for( int $user_id ): ?string;
}
