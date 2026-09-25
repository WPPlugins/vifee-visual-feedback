<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use InvalidArgumentException;

final class Uuid {
	private function __construct( private readonly string $value ) {}

	public static function from_string( string $value ): self {
		$value = strtolower( $value );
		if ( 1 !== preg_match( '/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/', $value ) ) {
			throw new InvalidArgumentException( __( 'Invalid UUID.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		return new self( $value );
	}

	/** Name-based (version 5 layout): the same name always yields the same UUID. */
	public static function named( string $name ): self {
		$hash = sha1( $name );
		return new self(
			sprintf(
				'%s-%s-5%s-%x%s-%s',
				substr( $hash, 0, 8 ),
				substr( $hash, 8, 4 ),
				substr( $hash, 13, 3 ),
				( hexdec( $hash[16] ) & 0x3 ) | 0x8,
				substr( $hash, 17, 3 ),
				substr( $hash, 20, 12 )
			)
		);
	}

	public function value(): string {
		return $this->value;
	}

	public function equals( self $other ): bool {
		return $this->value === $other->value;
	}

	public function __toString(): string {
		return $this->value;
	}
}
