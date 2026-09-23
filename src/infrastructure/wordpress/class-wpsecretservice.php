<?php
/**
 * Hashing and generation of review-link and session secrets.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Infrastructure\WordPress;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\SecretService;

/**
 * Review links and sessions are found by hash: the plaintext token is sent to
 * the reviewer once and never stored. The hashing key therefore has to survive
 * for as long as the links do.
 *
 * It used to be `wp_salt( 'auth' )`. Rotating WordPress salts is routine — some
 * hosts and security plugins do it automatically — and every rotation changed
 * every hash, so no stored `token_hash` could ever be matched again. Every
 * review link and guest session died permanently, with no way to recover them
 * because the plaintext existed only in the reviewer's browser. The key now
 * lives in its own option.
 */
final class WpSecretService implements SecretService {
	public const OPTION_NAME = 'vifee_token_key';

	public function generate(): string {
		return bin2hex( random_bytes( 32 ) );
	}

	public function hash( string $plain ): string {
		return hash_hmac( 'sha256', $plain, PersistentKey::bytes( self::OPTION_NAME ) );
	}

	public function matches( string $plain, string $hash ): bool {
		return hash_equals( $hash, $this->hash( $plain ) );
	}
}
