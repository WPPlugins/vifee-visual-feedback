<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

final class CommentText {
	public const MAX_LENGTH = 10000;

	/** Trimmed text with every control character except tab and newline removed. */
	public static function normalize( string $text ): string {
		return trim( (string) preg_replace( '/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', '', $text ) );
	}

	public static function is_within_limits( string $normalized ): bool {
		return '' !== $normalized && self::MAX_LENGTH >= mb_strlen( $normalized );
	}
}
