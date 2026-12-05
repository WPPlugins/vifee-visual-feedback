<?php
/**
 * Plugin composition root.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Delivery\Rest\OriginGuard;
use Vifee\Infrastructure\Local\Installer;
use Vifee\Infrastructure\Local\StorageRekeyMigration;
use Vifee\Infrastructure\WordPress\AccessSettings;
use Vifee\Infrastructure\WordPress\PrivacyHandler;
use Vifee\Infrastructure\WordPress\RecoveryMode;
use Vifee\Infrastructure\WordPress\ServiceContainer;

final class Plugin {
	private static ?self $instance = null;
	private bool $booted           = false;

	public static function instance(): self {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	public function boot(): void {
		if ( $this->booted ) {
			return;
		}
		$this->booted  = true;
		$installer     = new Installer();
		$container     = new ServiceContainer();
		$privacy       = new PrivacyHandler();
		$notifications = $container->notification_dispatcher();

		register_activation_hook( VIFEE_FILE, array( $installer, 'activate' ) );
		register_deactivation_hook( VIFEE_FILE, array( $installer, 'deactivate' ) );
		add_action( 'plugins_loaded', array( $installer, 'maybe_upgrade' ) );
		add_action( 'admin_notices', array( $installer, 'render_upgrade_failure_notice' ) );
		add_action( 'rest_api_init', array( $container, 'register_rest_routes' ) );
		add_action( 'admin_menu', array( $container, 'register_admin_page' ) );
		add_action( 'admin_enqueue_scripts', array( $container, 'enqueue_admin' ) );
		add_action( 'wp_enqueue_scripts', array( $container, 'enqueue_widget' ) );
		add_action( 'wp_head', array( $container, 'print_widget_runtime' ), 20 );
		add_action( 'send_headers', array( $container, 'send_widget_headers' ) );
		add_action( 'admin_post_vifee_attachment', array( $container, 'download_attachment' ) );
		add_filter( 'rest_send_nocache_headers', array( ServiceContainer::class, 'nocache_for_guests' ) );
		add_filter( 'wpmu_drop_tables', array( ServiceContainer::class, 'drop_site_tables' ), 10, 2 );
		add_filter( 'rest_pre_dispatch', array( OriginGuard::class, 'check' ), 10, 3 );
		add_action( 'vifee_daily_maintenance', array( $container, 'run_maintenance' ) );
		add_action( 'vifee_record_activity', array( $container, 'record_activity' ), 10, 3 );
		add_action( StorageRekeyMigration::HOOK, array( $container, 'rekey_storage' ) );
		add_action( 'vifee_reassign_feedback_status', array( $container, 'reassign_feedback_status' ), 10, 2 );
		add_action( 'vifee_reassign_feedback_issue_type', array( $container, 'reassign_feedback_issue_type' ), 10, 2 );
		add_action( 'vifee_purge_feedback', array( $container, 'purge_feedback' ), 10, 1 );
		add_filter( 'vifee_guest_actions', array( $container, 'guest_actions' ) );
		add_action( 'admin_bar_menu', array( $container, 'add_admin_bar_node' ), 80 );
		add_filter( 'user_has_cap', array( AccessSettings::class, 'filter_caps' ), 10, 4 );
		add_action( 'init', array( RecoveryMode::class, 'notify_owners' ) );
		add_action( 'admin_notices', array( RecoveryMode::class, 'render_notice' ) );
		foreach ( array( 'set_user_role', 'add_user_role', 'remove_user_role', 'deleted_user', 'delete_option_vifee_admin_access' ) as $event ) {
			add_action( $event, array( AccessSettings::class, 'forget' ) );
		}
		foreach ( array( 'set_user_role', 'remove_user_role', 'deleted_user' ) as $event ) {
			add_action( $event, array( AccessSettings::class, 'warn_when_locked' ), 20 );
		}
		foreach ( array( 'vifee_feedback_created', 'vifee_feedback_updated', 'vifee_feedback_deleted' ) as $event ) {
			add_action( $event, array( $container, 'forget_open_feedback_count' ) );
		}
		$privacy->register();
		$notifications->register();
	}

	private function __construct() {}
}
