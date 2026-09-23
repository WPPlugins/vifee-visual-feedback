<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

interface SecretService {
	public function generate(): string;
	public function hash( string $plain ): string;
	public function matches( string $plain, string $hash ): bool;
}
