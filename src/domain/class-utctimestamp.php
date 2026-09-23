<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use DateTimeImmutable;
use DateTimeZone;
use InvalidArgumentException;

final class UtcTimestamp {
	private function __construct( private readonly DateTimeImmutable $value ) {}

	public static function from_string( string $value ): self {
		$date = DateTimeImmutable::createFromFormat( '!Y-m-d H:i:s', $value, new DateTimeZone( 'UTC' ) );
		if ( false === $date || $date->format( 'Y-m-d H:i:s' ) !== $value ) {
			throw new InvalidArgumentException( __( 'Invalid UTC timestamp.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		return new self( $date );
	}

	public static function from_date_time( DateTimeImmutable $value ): self {
		return new self( $value->setTimezone( new DateTimeZone( 'UTC' ) ) );
	}

	public function database_value(): string {
		return $this->value->format( 'Y-m-d H:i:s' );
	}

	public function iso8601(): string {
		return $this->value->format( 'Y-m-d\TH:i:s\Z' );
	}

	public function is_before( self $other ): bool {
		return $this->value < $other->value; }

	/** Unix epoch seconds — for TTL arithmetic (cookie expiry vs session). */
	public function timestamp(): int {
		return $this->value->getTimestamp(); }
}
