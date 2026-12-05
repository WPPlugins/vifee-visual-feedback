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
		// cannot keep the block alive forever by staying under the radar.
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
	 * persistent object cache backend (Redis/Memcached). A backend without incr
	 * support falls back to the transient counter rather than leaving the bucket
	 * uncounted.
	 */
	private function increment_via_object_cache( string $cache_key, int $expiry ): int {
		wp_cache_add( $cache_key, 0, self::CACHE_GROUP, $expiry );
		$incremented = wp_cache_incr( $cache_key, 1, self::CACHE_GROUP );
		return false === $incremented
			? $this->increment_via_transient( $cache_key, $expiry )
			: (int) $incremented;
	}

	/**
	 * Fallback for sites without a persistent object cache. The counter lives
	 * in a transient-shaped option row and is incremented in one upsert, so
	 * concurrent requests cannot both read the same value and lose a hit;
	 * WordPress's own expired-transient cleanup removes the rows.
	 */
	private function increment_via_transient( string $cache_key, int $expiry ): int {
		global $wpdb;
		$name = '_transient_vifee_rate_' . $cache_key;
		// phpcs:disable WordPress.DB.DirectDatabaseQuery -- an atomic counter is the point; the options API has no increment.
		$wpdb->query(
			$wpdb->prepare(
				"INSERT IGNORE INTO %i (option_name, option_value, autoload) VALUES (%s, %s, 'off')",
				$wpdb->options,
				'_transient_timeout_vifee_rate_' . $cache_key,
				(string) ( time() + $expiry )
			)
		);
		$wpdb->query(
			$wpdb->prepare(
				"INSERT INTO %i (option_name, option_value, autoload) VALUES (%s, '1', 'off') ON DUPLICATE KEY UPDATE option_value = option_value + 1",
				$wpdb->options,
				$name
			)
		);
		$count = (int) $wpdb->get_var( $wpdb->prepare( 'SELECT option_value FROM %i WHERE option_name = %s', $wpdb->options, $name ) );
		// phpcs:enable WordPress.DB.DirectDatabaseQuery
		return max( 1, $count );
	}
}
