<?php
/**
 * Shared key/label validation for workflow entry value objects.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use InvalidArgumentException;

/**
 * WorkflowStatus, WorkflowPriority, and WorkflowIssueType each pair a stable
 * machine key with a display label under identical constraints; this trait
 * keeps that one rule set in one place.
 */
trait WorkflowEntryValidation {
	private static function validate_key( string $key, string $noun ): string {
		$key = trim( $key );
		if ( 1 !== preg_match( '/^[a-z][a-z0-9_]{0,31}$/', $key ) ) {
			throw new InvalidArgumentException( "Workflow {$noun} key must be lowercase alphanumeric with underscores." ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- $noun is always an internal literal ('status'/'priority'/'issue type'), never request-derived.
		}
		return $key;
	}

	private static function validate_label( string $label, string $noun ): string {
		$label = trim( $label );
		if ( '' === $label || mb_strlen( $label ) > 60 ) {
			throw new InvalidArgumentException( "Workflow {$noun} label must contain 1 to 60 characters." ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- $noun is always an internal literal ('status'/'priority'/'issue type'), never request-derived.
		}
		return $label;
	}

	private static function validate_color( string $color, string $noun = 'status' ): string {
		$color = strtolower( trim( $color ) );
		if ( 1 !== preg_match( '/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/', $color ) ) {
			throw new InvalidArgumentException( "Workflow {$noun} color must be a hex value like #3b82f6." ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- $noun is always an internal literal, never request-derived.
		}
		if ( 4 === strlen( $color ) ) {
			$color = '#' . $color[1] . $color[1] . $color[2] . $color[2] . $color[3] . $color[3];
		}
		return $color;
	}
}
