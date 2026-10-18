<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * The `@[Label](mention:ID)` token shared with the widget and the cloud. The
 * pattern is exactly the widget renderer's, so every token that would be
 * highlighted goes through keep(). A label never holds `[`: each match start
 * then scans only to the next bracket, which keeps keep() linear per pass.
 */
final class Mentions {
	private const TOKEN = '/@\[([^[\]\n]+)\]\(mention:([A-Za-z0-9-]{1,64})\)/u';

	/** @return list<string> */
	public static function ids( string $text ): array {
		preg_match_all( self::TOKEN, $text, $matches );
		return array_values( array_unique( $matches[2] ) );
	}

	/** Disallowed tokens become plain `@Label`; repeated because removing one can expose another. */
	public static function keep( string $text, array $allowed ): string {
		$replace = static fn ( array $token ): string => in_array( $token[2], $allowed, true ) ? $token[0] : '@' . $token[1];
		do {
			$before = $text;
			$text   = (string) preg_replace_callback( self::TOKEN, $replace, $before );
		} while ( $text !== $before );
		return $text;
	}

	/** For e-mail, Slack and trackers: just `@Label`. */
	public static function plain( string $text ): string {
		return self::keep( $text, array() );
	}
}
