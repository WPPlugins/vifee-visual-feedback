<?php
/**
 * Resolves the private attachment storage root.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Infrastructure\Local;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

final class PrivateStoragePath {
	/**
	 * `wp_content_dir()` is not writable by PHP on a meaningful share of hosts,
	 * while `wp_upload_dir()['basedir']` almost always is — it is the standard
	 * location plugins use for private, non-public files. Existing installs
	 * that already have a `wp-content/vifee-private` directory keep using it so
	 * an upgrade never "loses" previously stored attachments; only fresh
	 * installs (and any that migrate the folder themselves) get the new path.
	 */
	public static function resolve(): string {
		if ( defined( 'VIFEE_PRIVATE_DIR' ) && is_string( VIFEE_PRIVATE_DIR ) && '' !== VIFEE_PRIVATE_DIR ) {
			return rtrim( VIFEE_PRIVATE_DIR, '/\\' );
		}
		$legacy = WP_CONTENT_DIR . '/vifee-private';
		if ( is_dir( $legacy ) ) {
			return $legacy;
		}
		$uploads = wp_upload_dir( null, false );
		if ( ! is_array( $uploads ) || ! isset( $uploads['basedir'] ) || ! is_string( $uploads['basedir'] ) || '' === $uploads['basedir'] ) {
			throw new \RuntimeException( 'Vifee: wp_upload_dir() did not return a usable basedir; cannot resolve private storage location.' );
		}
		return rtrim( $uploads['basedir'], '/\\' ) . '/vifee-private';
	}
}
