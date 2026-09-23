<?php
declare(strict_types=1);

namespace Vifee\Infrastructure\WordPress;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Application\RateLimitException;
use Vifee\Domain\RateLimiter;

final class WpRateLimiter implements RateLimiter {
	private const CACHE_GROUP = 'vifee_rate_limit';

	public function assert_allowed( string $bucket, string $key, int $limit, int $window_seconds ): void {
		$window_seconds = max( 1, $window_seconds );
		// Fixed (non-sliding) window: the bucket index is part of the cache key, so
		// the TTL never needs to be renewed by later requests and a busy attacker
		// can no longer keep the block alive forever by staying under the radar.
		$window_index = (int) floor( time() / $window_seconds );
		$cache_key    = hash_hmac( 'sha256', $bucket . '|' . $key . '|' . $window_index, wp_salt( 'nonce' ) );
		$expiry       = $window_seconds + 5;

		$count = wp_using_ext_object_cache()
			? $this->increment_via_object_cache( $cache_key, $expiry )
			: $this->increment_via_transient( $cache_key, $expiry );

		if ( $count > $limit ) {
			throw new RateLimitException( __( 'Too many requests.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
	}

	/**
	 * `wp_cache_add()` followed by `wp_cache_incr()` is effectively atomic on a
	 * persistent object cache backend (Redis/Memcached), unlike the previous
	 * get_transient()/set_transient() pair which lost increments under
	 * concurrent requests (TOCTOU). A backend without incr support falls back
	 * to the transient counter rather than leaving the bucket uncounted.
	 */
	private function increment_via_object_cache( string $cache_key, int $expiry ): int {
		wp_cache_add( $cache_key, 0, self::CACHE_GROUP, $expiry );
		$incremented = wp_cache_incr( $cache_key, 1, self::CACHE_GROUP );
		return false === $incremented
			? $this->increment_via_transient( $cache_key, $expiry )
			: (int) $incremented;
	}

	/**
	 * Fallback for sites without a persistent object cache. The Transients API
	 * has no atomic increment, so this remains best-effort under heavy
	 * concurrency, but the fixed-window bucketing above already removes the
	 * "block never expires" defect, which was the more serious issue.
	 */
	private function increment_via_transient( string $cache_key, int $expiry ): int {
		$transient_key = 'vifee_rate_' . $cache_key;
		$current       = get_transient( $transient_key );
		$count         = ( false === $current ? 0 : (int) $current ) + 1;
		set_transient( $transient_key, $count, $expiry );
		return $count;
	}
}
