<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use InvalidArgumentException;

final class CommentAnchor {
	private function __construct( private readonly array $payload ) {}

	public static function from_array( array $payload ): self {
		$x_pct          = self::number( $payload, 'xPct' );
		$y_pct          = self::number( $payload, 'yPct' );
		$selector       = self::nullable_string( $payload, 'elementSelector' );
		$xpath          = self::xpath( self::nullable_string( $payload, 'elementXPath' ) );
		$element_x      = self::nullable_number( $payload, 'elementXOffset' );
		$element_y      = self::nullable_number( $payload, 'elementYOffset' );
		$element_anchor = null !== $selector || null !== $xpath || null !== $element_x || null !== $element_y;

		if ( $x_pct < 0 || $x_pct > 100 || $y_pct < 0 || $y_pct > 100 ) {
			throw new InvalidArgumentException( __( 'Invalid document position.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		if ( $element_anchor && ( null === $selector || null === $xpath || null === $element_x || null === $element_y ) ) {
			throw new InvalidArgumentException( __( 'Incomplete element anchor.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		if ( ( null !== $element_x && ( $element_x < 0 || $element_x > 1 ) ) || ( null !== $element_y && ( $element_y < 0 || $element_y > 1 ) ) ) {
			throw new InvalidArgumentException( __( 'Invalid element offset.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}

		return new self(
			array(
				'xPct'            => $x_pct,
				'yPct'            => $y_pct,
				'elementSelector' => $selector,
				'elementXPath'    => $xpath,
				'elementXOffset'  => $element_x,
				'elementYOffset'  => $element_y,
			)
		);
	}

	public function to_array(): array {
		return $this->payload;
	}

	private static function nullable_string( array $payload, string $key ): ?string {
		$value = trim( (string) ( $payload[ $key ] ?? '' ) );
		if ( '' === $value ) {
			return null;
		}
		if ( mb_strlen( $value ) > 2048 ) {
			throw new InvalidArgumentException( __( 'Anchor locator is too long.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		return $value;
	}

	/**
	 * The widget sends "/html(1)/body(1)" because hosting firewalls reject any
	 * request carrying "/tag[1]". Only a path made entirely of such segments
	 * is turned back into an XPath; anything else is kept as sent.
	 */
	private static function xpath( ?string $value ): ?string {
		if ( null === $value || 1 !== preg_match( '~^(?:/[^/()\[\]]+\(\d+\))+$~', $value ) ) {
			return $value;
		}
		return preg_replace( '~\((\d+)\)~', '[$1]', $value );
	}

	private static function nullable_number( array $payload, string $key ): ?float {
		if ( ! array_key_exists( $key, $payload ) || null === $payload[ $key ] ) {
			return null;
		}
		return self::number( $payload, $key );
	}

	private static function number( array $payload, string $key ): float {
		if ( ! isset( $payload[ $key ] ) || ! is_numeric( $payload[ $key ] ) ) {
			throw new InvalidArgumentException( __( 'Anchor coordinate is missing.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		return (float) $payload[ $key ];
	}
}
