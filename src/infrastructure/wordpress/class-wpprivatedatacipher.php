<?php
declare(strict_types=1);

namespace Vifee\Infrastructure\WordPress;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use RuntimeException;
use Vifee\Domain\PrivateDataCipher;

final class WpPrivateDataCipher implements PrivateDataCipher {
	private const CIPHER     = 'aes-256-gcm';
	public const OPTION_NAME = 'vifee_crypto_key';

	public function encrypt( string $plain ): string {
		$iv        = random_bytes( 12 );
		$tag       = '';
		$encrypted = openssl_encrypt( $plain, self::CIPHER, $this->key(), OPENSSL_RAW_DATA, $iv, $tag );
		if ( false === $encrypted ) {
			throw new RuntimeException( 'Private data encryption failed.' ); }
		return bin2hex( $iv . $tag . $encrypted );
	}

	/**
	 * Decrypts a ciphertext, returning null (rather than throwing) when the
	 * value cannot be decrypted, so a corrupted or foreign value never crashes
	 * a request that merely lists reviewers.
	 */
	public function decrypt( string $ciphertext ): ?string {
		$payload = 1 === preg_match( '/^(?:[0-9a-f]{2})+$/i', $ciphertext ) ? hex2bin( $ciphertext ) : false;
		if ( false === $payload || strlen( $payload ) < 29 ) {
			$this->log_failure( 'Private data ciphertext is malformed.' );
			return null;
		}
		$plain = openssl_decrypt( substr( $payload, 28 ), self::CIPHER, $this->key(), OPENSSL_RAW_DATA, substr( $payload, 0, 12 ), substr( $payload, 12, 16 ) );
		if ( false === $plain ) {
			$this->log_failure( 'Private data could not be decrypted; the encryption key may have changed.' );
			return null;
		}
		return $plain;
	}

	/**
	 * The encryption key lives in its own option instead of being derived from
	 * a WordPress salt, so rotating `wp_salt('secure_auth')` (a routine security
	 * response many hosts and security plugins perform) does not silently make
	 * every stored reviewer email unreadable.
	 */
	private function key(): string {
		return PersistentKey::bytes( self::OPTION_NAME );
	}

	private function log_failure( string $message ): void {
		if ( function_exists( 'error_log' ) && defined( 'WP_DEBUG' ) && WP_DEBUG ) {
			error_log( '[vifee] ' . $message ); // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_error_log
		}
	}
}
