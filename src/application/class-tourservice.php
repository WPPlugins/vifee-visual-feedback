<?php
/**
 * Reads and writes per-user guided-tour progress for the admin panel.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Application;

use Vifee\Domain\TourProgressStore;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * A single guided tour, tracked per WordPress user: has this admin finished
 * (or dismissed) it, or not. Reset restarts it from the first step.
 */
final class TourService {
	public function __construct( private readonly TourProgressStore $store ) {}

	/**
	 * @return array{completed: bool}
	 */
	public function view( int $user_id ): array {
		return array( 'completed' => $this->store->is_completed( $user_id ) );
	}

	/**
	 * @param array<string, mixed> $input Raw JSON body of the PATCH request.
	 *
	 * @return array{completed: bool}
	 */
	public function patch( int $user_id, array $input ): array {
		if ( array_key_exists( 'reset', $input ) && true === $input['reset'] ) {
			$this->store->reset( $user_id );
		} elseif ( true === ( $input['completed'] ?? null ) ) {
			$this->store->complete( $user_id );
		}
		return $this->view( $user_id );
	}
}
