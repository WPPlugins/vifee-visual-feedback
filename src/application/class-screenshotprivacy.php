<?php
/**
 * What the widget hides in a screenshot before it leaves the reviewer's browser.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Application;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Masking is on by default for form fields: relying on a reviewer to cover
 * personal data by hand before sending a screenshot does not hold up.
 * Passwords and elements marked `data-vifee-mask` are hidden by the widget
 * whatever these settings say.
 */
final class ScreenshotPrivacy {
	public const OPTION_MASK_FIELDS    = 'vifee_mask_fields';
	public const OPTION_MASK_TEXT      = 'vifee_mask_text';
	public const OPTION_MASK_SELECTORS = 'vifee_mask_selectors';
	public const OPTION_AUTO           = 'vifee_auto_screenshot';

	public const MAX_SELECTORS       = 50;
	public const MAX_SELECTOR_LENGTH = 200;

	/**
	 * The widget's bootstrap shape.
	 *
	 * @param \Closure(string, mixed=): mixed $get_option
	 *
	 * @return array{maskFields: bool, maskText: bool, maskSelectors: list<string>}
	 */
	public static function read( \Closure $get_option ): array {
		$selectors = $get_option( self::OPTION_MASK_SELECTORS, '' );
		return array(
			'maskFields'     => (bool) $get_option( self::OPTION_MASK_FIELDS, true ),
			'maskText'       => (bool) $get_option( self::OPTION_MASK_TEXT, false ),
			'maskSelectors'  => array_slice( self::selectors( is_string( $selectors ) ? $selectors : '' ), 0, self::MAX_SELECTORS ),
			'autoScreenshot' => (bool) $get_option( self::OPTION_AUTO, true ),
		);
	}

	/**
	 * One selector per line, trimmed, blank lines and duplicates dropped.
	 *
	 * @return list<string>
	 */
	public static function selectors( string $text ): array {
		$lines = preg_split( '/\R/', $text );
		$lines = array_map( 'trim', false === $lines ? array() : $lines );
		return array_values( array_unique( array_filter( $lines, static fn ( string $line ): bool => '' !== $line ) ) );
	}
}
