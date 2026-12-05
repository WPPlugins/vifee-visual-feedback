<?php
/**
 * Reads and writes the admin-facing plugin settings.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Application;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Single source of truth for the settings the React panel reads and writes
 * through GET/PATCH /vifee/v1/admin/settings. All WordPress access arrives
 * as closures so the rules below stay unit-testable without a database:
 *
 * - PATCH is atomic: every provided field is validated first; one invalid
 *   value means zero option writes, so a bad request can never half-apply.
 * - Unknown keys are ignored silently — the client may send whole sections
 *   it fetched earlier without the server rejecting fields it does not own.
 * - Reading stored data fails closed exactly like NotificationSettings::mode():
 *   junk in an option degrades to off/immediate defaults, never to a fatal.
 */
final class AdminSettingsService {
	public const OPTION_DELETE_ON_UNINSTALL = 'vifee_delete_data_on_uninstall';

	/** @var list<string> */
	private const MODES = array(
		NotificationSettings::MODE_IMMEDIATE,
		NotificationSettings::MODE_DAILY,
		NotificationSettings::MODE_SMART,
		NotificationSettings::MODE_OFF,
	);

	/** @var \Closure(string, mixed=): mixed */
	private \Closure $get_option;

	/** @var \Closure(string, mixed): void */
	private \Closure $update_option;

	/** @var \Closure(string): string */
	private \Closure $sanitize_textarea;

	/**
	 * @param \Closure(string, mixed=): mixed $get_option
	 * @param \Closure(string, mixed): void   $update_option
	 * @param \Closure(string): string        $sanitize_textarea
	 */
	public function __construct(
		\Closure $get_option,
		\Closure $update_option,
		\Closure $sanitize_textarea
	) {
		$this->get_option        = $get_option;
		$this->update_option     = $update_option;
		$this->sanitize_textarea = $sanitize_textarea;
	}

	/**
	 * The full AdminSettingsView shape (camelCase) for the REST envelope.
	 *
	 * @return array<string, mixed>
	 */
	public function all(): array {
		return $this->view();
	}

	/**
	 * Applies any subset of the view's writable fields. Returns the fresh
	 * view plus a per-field error map; when the map is non-empty nothing was
	 * written.
	 *
	 * @param array<string, mixed> $input Raw JSON body of the PATCH request.
	 *
	 * @return array{view: array<string, mixed>, errors: array<string, string>}
	 */
	public function patch( array $input ): array {
		$errors = array();
		$writes = array();

		if ( isset( $input['general'] ) && is_array( $input['general'] ) ) {
			$section = $input['general'];
			if ( array_key_exists( 'deleteDataOnUninstall', $section ) ) {
				$writes[ self::OPTION_DELETE_ON_UNINSTALL ] = (bool) $section['deleteDataOnUninstall'];
			}
			if ( array_key_exists( 'widgetLanguage', $section ) ) {
				$language = $section['widgetLanguage'];
				if ( is_string( $language ) && in_array( $language, WidgetLanguage::CHOICES, true ) ) {
					$writes[ WidgetLanguage::OPTION ] = $language;
				} else {
					$errors['general.widgetLanguage'] = __( 'Choose a widget language from the list.', 'vifee-visual-feedback' );
				}
			}
		}

		if ( isset( $input['notifications'] ) && is_array( $input['notifications'] ) ) {
			$section = $input['notifications'];
			if ( array_key_exists( 'mode', $section ) ) {
				$mode = $section['mode'];
				if ( is_string( $mode ) && in_array( $mode, self::MODES, true ) ) {
					$writes[ NotificationSettings::OPTION_MODE ] = $mode;
				} else {
					$errors['notifications.mode'] = __( 'Invalid notification mode.', 'vifee-visual-feedback' );
				}
			}
			if ( array_key_exists( 'recipients', $section ) ) {
				$value      = $section['recipients'];
				$recipients = ( $this->sanitize_textarea )( is_scalar( $value ) ? (string) $value : '' );
				// A dropped address would silently widen the mail to every manager.
				$invalid = array_filter( (array) preg_split( '/[\s,;]+/', $recipients, -1, PREG_SPLIT_NO_EMPTY ), static fn ( $address ): bool => ! is_email( $address ) );
				if ( array() !== $invalid ) {
					$errors['notifications.recipients'] = __( 'Enter valid email addresses, separated by commas or new lines.', 'vifee-visual-feedback' );
				} else {
					$writes[ NotificationSettings::OPTION_RECIPIENTS ] = $recipients;
				}
			}
			if ( array_key_exists( 'guestReplies', $section ) ) {
				$writes[ NotificationSettings::OPTION_GUEST ] = (bool) $section['guestReplies'];
			}
		}

		if ( isset( $input['privacy'] ) && is_array( $input['privacy'] ) ) {
			$section = $input['privacy'];
			if ( array_key_exists( 'maskFields', $section ) ) {
				$writes[ ScreenshotPrivacy::OPTION_MASK_FIELDS ] = (bool) $section['maskFields'];
			}
			if ( array_key_exists( 'maskText', $section ) ) {
				$writes[ ScreenshotPrivacy::OPTION_MASK_TEXT ] = (bool) $section['maskText'];
			}
			if ( array_key_exists( 'autoScreenshot', $section ) ) {
				$writes[ ScreenshotPrivacy::OPTION_AUTO ] = (bool) $section['autoScreenshot'];
			}
			if ( array_key_exists( 'maskSelectors', $section ) ) {
				$value     = $section['maskSelectors'];
				$selectors = ScreenshotPrivacy::selectors( ( $this->sanitize_textarea )( is_scalar( $value ) ? (string) $value : '' ) );
				$too_long  = array_filter( $selectors, static fn ( string $selector ): bool => mb_strlen( $selector ) > ScreenshotPrivacy::MAX_SELECTOR_LENGTH );
				if ( count( $selectors ) > ScreenshotPrivacy::MAX_SELECTORS || array() !== $too_long ) {
					$errors['privacy.maskSelectors'] = sprintf(
						/* translators: 1: maximum number of selectors, 2: maximum selector length. */
						__( 'Enter up to %1$d selectors, each up to %2$d characters.', 'vifee-visual-feedback' ),
						ScreenshotPrivacy::MAX_SELECTORS,
						ScreenshotPrivacy::MAX_SELECTOR_LENGTH
					);
				} else {
					$writes[ ScreenshotPrivacy::OPTION_MASK_SELECTORS ] = implode( "\n", $selectors );
				}
			}
		}

		if ( ! empty( $errors ) ) {
			return array(
				'view'   => $this->view(),
				'errors' => $errors,
			);
		}

		foreach ( $writes as $name => $value ) {
			( $this->update_option )( $name, $value );
		}
		return array(
			'view'   => $this->view(),
			'errors' => array(),
		);
	}

	/**
	 * @return array<string, mixed>
	 */
	private function view(): array {
		return array(
			'general'       => array(
				'deleteDataOnUninstall' => (bool) ( $this->get_option )( self::OPTION_DELETE_ON_UNINSTALL, false ),
				'widgetLanguage'        => WidgetLanguage::stored( $this->get_option ),
			),
			'notifications' => array(
				'mode'         => $this->stored_mode(),
				'recipients'   => (string) ( $this->get_option )( NotificationSettings::OPTION_RECIPIENTS, '' ),
				'guestReplies' => (bool) ( $this->get_option )( NotificationSettings::OPTION_GUEST, false ),
			),
			'privacy'       => array(
				'maskFields'     => (bool) ( $this->get_option )( ScreenshotPrivacy::OPTION_MASK_FIELDS, true ),
				'maskText'       => (bool) ( $this->get_option )( ScreenshotPrivacy::OPTION_MASK_TEXT, false ),
				'maskSelectors'  => (string) ( $this->get_option )( ScreenshotPrivacy::OPTION_MASK_SELECTORS, '' ),
				'autoScreenshot' => (bool) ( $this->get_option )( ScreenshotPrivacy::OPTION_AUTO, true ),
			),
		);
	}

	/**
	 * Junk in the stored mode fails CLOSED to off — mirroring
	 * NotificationSettings::mode() — so a typo can never re-enable the most
	 * intrusive behaviour by itself.
	 */
	private function stored_mode(): string {
		$mode = ( $this->get_option )( NotificationSettings::OPTION_MODE, NotificationSettings::MODE_IMMEDIATE );
		return is_string( $mode ) && in_array( $mode, self::MODES, true )
			? $mode
			: NotificationSettings::MODE_OFF;
	}
}
