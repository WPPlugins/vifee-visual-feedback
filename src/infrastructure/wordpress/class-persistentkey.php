<?php
/**
 * A long-lived secret key stored in wp_options.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Infrastructure\WordPress;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Keys that outlive a request must not be derived from WordPress salts.
 * Rotating salts is routine incident response, performed by hosts and by
 * security plugins, and anything keyed to a salt silently breaks when it
 * happens: encrypted values become unreadable and hashed lookups stop
 * matching. Both failures are unrecoverable because the plaintext only ever
 * existed on the client.
 *
 * Keys are generated lazily so an installation that predates a given key still
 * works, and seeded at activation so the common path never generates one
 * mid-request.
 */
final class PersistentKey {
	private const LENGTH = 32;

	/** Raw key bytes, generating and persisting one on first use. */
	public static function bytes( string $option_name ): string {
		$decoded = self::decode( get_option( $option_name, '' ) );
		if ( null !== $decoded ) {
			return $decoded;
		}
		// Activation seeds every known key; reaching this line means a key was
		// generated mid-request instead (fresh install path never hit
		// activate, or a partially restored database). Losing such an option
		// invalidates every token derived from it, so leave a trace.
		error_log( "[vifee] persistent key '{$option_name}' was generated at runtime, not during activation." ); // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_error_log -- durability signal worth a log entry.
		return self::create( $option_name );
	}

	/** Create the key if it does not exist yet, without returning it. */
	public static function ensure( string $option_name ): void {
		if ( null === self::decode( get_option( $option_name, '' ) ) ) {
			self::create( $option_name );
		}
	}

	/**
	 * add_option() is the race guard: only the request that inserts the row
	 * owns the key. Autoloaded: 44 bytes read on nearly every request.
	 */
	private static function create( string $option_name ): string {
		$generated = random_bytes( self::LENGTH );
		$encoded   = base64_encode( $generated ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_encode -- storage encoding for random binary key bytes in wp_options (a text column), not code obfuscation.
		if ( add_option( $option_name, $encoded, '', true ) ) {
			return $generated;
		}
		$winner = self::decode( get_option( $option_name, '' ) );
		if ( null !== $winner ) {
			return $winner;
		}
		update_option( $option_name, $encoded, true );
		return $generated;
	}

	private static function decode( mixed $stored ): ?string {
		if ( ! is_string( $stored ) || '' === $stored ) {
			return null;
		}
		$decoded = base64_decode( $stored, true ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_decode -- storage encoding for random binary key bytes in wp_options (a text column), not code obfuscation.
		return is_string( $decoded ) && self::LENGTH === strlen( $decoded ) ? $decoded : null;
	}
}
