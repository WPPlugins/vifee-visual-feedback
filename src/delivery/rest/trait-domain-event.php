<?php
/**
 * Fires a post-commit domain event without letting a listener fail the request.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Delivery\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Throwable;

trait DomainEvent {
	private function emit( string $hook, mixed ...$args ): void {
		try {
			do_action( $hook, ...$args );
		} catch ( Throwable $error ) {
			error_log( '[vifee] listener on ' . $hook . ' threw: ' . $error->getMessage() ); // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_error_log -- the row is already committed; a broken listener must not become the caller's error.
		}
	}
}
