<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use InvalidArgumentException;

final class PageIdentity {
	/**
	 * Mirrors the REST schema's maxLength for canonicalUrl and the feedback
	 * table's page_key column width, so a URL that passes validation can never
	 * fail (or silently truncate) at the persistence layer.
	 */
	private const MAX_URL_LENGTH = 2048;

	private function __construct( private readonly string $canonical_url ) {}

	public static function from_url( string $url ): self {
		if ( strlen( $url ) > self::MAX_URL_LENGTH ) {
			throw new InvalidArgumentException( __( 'Page URL exceeds the maximum allowed length.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		$matched = preg_match(
			'~^(?<scheme>https?)://(?<host>\[[^\]]+\]|[^/?#:]+)(?::(?<port>[0-9]+))?(?<path>/[^?#]*)?(?:\?(?<query>[^#]*))?(?:#.*)?$~i',
			$url,
			$parts
		);
		if ( 1 !== $matched ) {
			throw new InvalidArgumentException( __( 'Page URL must be HTTP or HTTPS.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}

		$scheme = strtolower( (string) $parts['scheme'] );
		$host   = strtolower( (string) $parts['host'] );
		$port   = isset( $parts['port'] ) && '' !== $parts['port'] ? ':' . (int) $parts['port'] : '';
		$path   = isset( $parts['path'] ) && '' !== $parts['path'] ? (string) $parts['path'] : '/';
		$path   = preg_replace( '#/+#', '/', $path ) ?? '/';
		$query  = self::normalized_query( (string) ( $parts['query'] ?? '' ) );

		return new self( $scheme . '://' . $host . $port . $path . ( '' !== $query ? '?' . $query : '' ) );
	}

	public function canonical_url(): string {
		return $this->canonical_url;
	}

	/**
	 * Deliberately scheme-less: a reviewer who bookmarks or is linked the http
	 * variant of a page that now redirects to https (or vice versa) must still
	 * match the same feedback thread, not land on an empty "other page."
	 * canonical_url() keeps the real scheme for display and navigation; only
	 * the matching key drops it.
	 */
	public function key(): string {
		return preg_replace( '~^https?://~i', '', $this->canonical_url ) ?? $this->canonical_url;
	}

	private static function normalized_query( string $query ): string {
		if ( '' === $query ) {
			return '';
		}

		$items = array();
		foreach ( explode( '&', $query ) as $position => $pair ) {
			$key = rawurldecode( explode( '=', $pair, 2 )[0] );
			if ( self::is_ignored_parameter( $key ) ) {
				continue;
			}
			$items[] = array(
				'key'      => $key,
				'position' => $position,
				'pair'     => $pair,
			);
		}

		usort(
			$items,
			static function ( array $left, array $right ): int {
				$key_order = $left['key'] <=> $right['key'];
				return 0 !== $key_order ? $key_order : ( $left['position'] <=> $right['position'] );
			}
		);
		return implode( '&', array_column( $items, 'pair' ) );
	}

	private static function is_ignored_parameter( string $key ): bool {
		$key = strtolower( $key );
		return str_starts_with( $key, 'utm_' ) || in_array( $key, array( 'gclid', 'fbclid', 'msclkid', 'vifee_token', 'vifee_feedback', '_wpnonce' ), true );
	}
}
