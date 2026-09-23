<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

interface PrivateDataCipher {
	public function encrypt( string $plain ): string;

	/**
	 * Decrypts a ciphertext. Returns null (instead of throwing) when the value
	 * cannot be decrypted, e.g. after a key rotation invalidated older ciphertexts.
	 */
	public function decrypt( string $ciphertext ): ?string;
}
