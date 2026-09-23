<?php
/**
 * Port for per-user "has this admin finished the guided tour" state.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

interface TourProgressStore {
	public function is_completed( int $user_id ): bool;

	public function complete( int $user_id ): void;

	public function reset( int $user_id ): void;
}
