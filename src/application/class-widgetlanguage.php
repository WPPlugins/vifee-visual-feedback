<?php
/**
 * The language the widget speaks to visitors.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Application;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * The widget carries its own translations and picks one by the locale it is
 * given: `site` follows the site language (`determine_locale()`), `auto` the
 * visitor's browser, a code fixes the language. A language the widget has no
 * catalog for falls back to English inside the widget.
 */
final class WidgetLanguage {
	public const OPTION = 'vifee_widget_language';

	/** @var list<string> */
	public const CHOICES = array( 'site', 'auto', 'en', 'pl', 'de', 'fr', 'es', 'it', 'nl' );

	/**
	 * Stored choice; junk in the option reads as the default.
	 *
	 * @param \Closure(string, mixed=): mixed $get_option
	 */
	public static function stored( \Closure $get_option ): string {
		$value = $get_option( self::OPTION, 'site' );
		return is_string( $value ) && in_array( $value, self::CHOICES, true ) ? $value : 'site';
	}

	/**
	 * The locale the widget gets in its bootstrap.
	 *
	 * @param \Closure(string, mixed=): mixed $get_option
	 */
	public static function locale( \Closure $get_option, string $site_locale ): string {
		$stored = self::stored( $get_option );
		return 'site' === $stored ? $site_locale : $stored;
	}
}
