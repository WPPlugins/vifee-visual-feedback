<?php
/**
 * Plugin Name:       Vifee – Bug Tracker & Kanban Board for Client Website Feedback
 * Plugin URI:        https://vifee.app/wordpress
 * Description:       Bug tracker and kanban board for client website feedback, kept on your own server.
 * Version:           1.5.1
 * Requires at least: 6.6
 * Requires PHP:      8.1
 * Author:            Grzegorz Puszka
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       vifee-visual-feedback
 * Domain Path:       /languages
 * @package Vifee
 */
declare(strict_types=1);
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
define( 'VIFEE_VERSION', '1.5.1' );
define( 'VIFEE_DB_VERSION', '17' );
define( 'VIFEE_SLUG', 'vifee-visual-feedback' );
define( 'VIFEE_FILE', __FILE__ );
define( 'VIFEE_PATH', plugin_dir_path( __FILE__ ) );
define( 'VIFEE_URL', plugin_dir_url( __FILE__ ) );
$vifee_autoloader = VIFEE_PATH . 'vendor/autoload.php';
if ( is_readable( $vifee_autoloader ) ) {
	require_once $vifee_autoloader;
	Vifee\Plugin::instance()->boot();
} else {
	add_action(
		'admin_notices',
		static function (): void {
			printf(
				'<div class="notice notice-error is-dismissible"><p>%s</p></div>',
				esc_html__( 'Vifee Visual Feedback is incomplete: vendor/autoload.php is missing. Reinstall the plugin.', 'vifee-visual-feedback' )
			);
		}
	);
}
