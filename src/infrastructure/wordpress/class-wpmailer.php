<?php
/**
 * wp_mail() transport.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Infrastructure\WordPress;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\Mailer;

/**
 * Sends multipart/alternative when an HTML body is supplied: `wp_mail()` takes
 * one body and one content type, so the plain-text part is attached as
 * PHPMailer's `AltBody` through a hook registered only for this one send.
 * Every recipient therefore gets readable text, whatever their client does
 * with the markup.
 */
final class WpMailer implements Mailer {
	public function send( string $to, string $subject, string $text, string $html = '' ): bool {
		if ( ! is_email( $to ) ) {
			return false;
		}
		if ( '' === $html ) {
			return (bool) wp_mail( $to, $subject, $text, array( 'Content-Type: text/plain; charset=UTF-8' ) );
		}

		$attach_text = static function ( $phpmailer ) use ( $text ): void {
			$phpmailer->AltBody = $text; // phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase -- PHPMailer's own property name.
		};
		add_action( 'phpmailer_init', $attach_text );
		try {
			return (bool) wp_mail( $to, $subject, $html, array( 'Content-Type: text/html; charset=UTF-8' ) );
		} finally {
			remove_action( 'phpmailer_init', $attach_text );
		}
	}
}
