<?php
/**
 * VIFEE_RECOVERY in wp-config.php: every administrator owns Vifee for as long as it is defined.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Infrastructure\WordPress;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * The way back in for sites without WP-CLI: whoever can edit wp-config.php
 * controls the site anyway. The owners hear about it once per recovery.
 */
final class RecoveryMode {
	public const NOTIFIED_OPTION = 'vifee_recovery_notified';

	public static function on(): bool {
		return defined( 'VIFEE_RECOVERY' ) && (bool) constant( 'VIFEE_RECOVERY' );
	}

	/** Hooked to `init`: e-mails the saved owners when recovery starts, forgets it when it ends. */
	public static function notify_owners(): void {
		if ( ! self::on() ) {
			// The flag is a missing option nearly always, which costs a query to
			// find out: forgetting it can wait for the next wp-admin request.
			if ( is_admin() && false !== get_option( self::NOTIFIED_OPTION ) ) {
				delete_option( self::NOTIFIED_OPTION );
			}
			return;
		}
		// add_option() fails when the option exists, so two requests cannot both send.
		if ( ! add_option( self::NOTIFIED_OPTION, time() ) ) {
			return;
		}
		$site = wp_specialchars_decode( (string) get_bloginfo( 'name' ), ENT_QUOTES );
		foreach ( AccessSettings::administrator_access()->saved_owners() as $owner_id ) {
			$owner = get_userdata( $owner_id );
			if ( ! $owner instanceof \WP_User || ! is_email( $owner->user_email ) ) {
				continue;
			}
			wp_mail(
				$owner->user_email,
				/* translators: %s: site name. */
				sprintf( __( '[%s] Vifee recovery mode is on', 'vifee-visual-feedback' ), $site ),
				sprintf(
					/* translators: 1: site address, 2: date and time. */
					__( "Vifee recovery mode was turned on at %1\$s on %2\$s: VIFEE_RECOVERY is defined in wp-config.php, so every administrator of the site has full access to Vifee, including settings and export.\n\nIf you did not expect this, ask whoever manages the site's files. Owners are back in charge once the line is removed from wp-config.php.", 'vifee-visual-feedback' ),
					home_url( '/' ),
					wp_date( (string) get_option( 'date_format' ) . ' ' . (string) get_option( 'time_format' ) )
				)
			);
		}
	}

	public static function render_notice(): void {
		if ( ! self::on() || ! current_user_can( Capabilities::ADMINISTER ) ) {
			return;
		}
		echo '<div class="notice notice-warning"><p>' . esc_html__( 'Vifee recovery mode is on: every administrator has full access to Vifee. Choose owners on Vifee → Settings → Access, then remove VIFEE_RECOVERY from wp-config.php.', 'vifee-visual-feedback' ) . '</p></div>';
	}
}
