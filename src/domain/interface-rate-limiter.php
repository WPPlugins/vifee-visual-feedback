<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

interface RateLimiter {
	public function assert_allowed( string $bucket, string $key, int $limit, int $window_seconds ): void;
}
