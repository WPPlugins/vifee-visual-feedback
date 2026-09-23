<?php
/**
 * User-meta backed implementation of TourProgressStore.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Infrastructure\WordPress;

use Vifee\Domain\TourProgressStore;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

final class WpUserTourProgressStore implements TourProgressStore {
	public const META_KEY = 'vifee_tour_completed';

	public function is_completed( int $user_id ): bool {
		return (bool) get_user_meta( $user_id, self::META_KEY, true );
	}

	public function complete( int $user_id ): void {
		update_user_meta( $user_id, self::META_KEY, true );
	}

	public function reset( int $user_id ): void {
		delete_user_meta( $user_id, self::META_KEY );
	}
}
