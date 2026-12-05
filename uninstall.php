<?php
/**
 * Plugin uninstall routine.
 *
 * When the "delete all data" option is enabled this removes everything the
 * plugin ever created — database tables, options, scheduled events,
 * transients AND the binary attachment storage on disk. Screenshots are
 * personal data; readme.txt promises their removal alongside DB rows, so
 * dropping only tables would silently keep every image on the server.
 *
 * On a network every site decides for itself; directories shared by all
 * sites are removed only when every site opted in.
 *
 * @package Vifee
 */

declare(strict_types=1);

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

require_once __DIR__ . '/src/infrastructure/local/class-privatestoragepath.php';

/**
 * Deletes only what PrivateBinaryStorage writes (flat files named by a 36-character
 * key, plus its guard files), so a misconfigured VIFEE_PRIVATE_DIR can never take anything else.
 */
function vifee_uninstall_remove_dir( string $root ): void {
	if ( '' === $root || ! is_dir( $root ) ) {
		return;
	}
	foreach ( (array) scandir( $root ) as $name ) {
		$name = (string) $name;
		if ( 1 === preg_match( '/^[0-9a-f-]{36}$/', $name ) || in_array( $name, array( 'index.php', '.htaccess', 'web.config' ), true ) ) {
			wp_delete_file( $root . '/' . $name ); // phpcs:ignore WordPress.WP.AlternativeFunctions.unlink_uninstall -- WP's own wrapper around unlink, allowed here.
		}
	}
	@rmdir( $root ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged,WordPress.WP.AlternativeFunctions.file_system_operations_rmdir -- uninstall runs outside any admin/FTP-credentials context where WP_Filesystem cannot be initialised; fails harmlessly when anything else is left.
}

/**
 * Removes the current site's data when it opted in.
 *
 * @return bool Whether this site's data was removed.
 */
function vifee_uninstall_site(): bool {
	global $wpdb;

	if ( false === get_option( 'vifee_db_version' ) ) {
		return true;
	}
	if ( true !== (bool) get_option( 'vifee_delete_data_on_uninstall', false ) ) {
		return false;
	}

	$tables = array(
		$wpdb->prefix . 'vifee_feedback_tags',
		$wpdb->prefix . 'vifee_activity',
		$wpdb->prefix . 'vifee_attachments',
		$wpdb->prefix . 'vifee_replies',
		$wpdb->prefix . 'vifee_feedback',
		$wpdb->prefix . 'vifee_sessions',
		$wpdb->prefix . 'vifee_review_links',
		$wpdb->prefix . 'vifee_tags',
		$wpdb->prefix . 'vifee_reviewers',
	);
	\Vifee\Infrastructure\Local\PrivateStoragePath::delete_files( (array) $wpdb->get_col( $wpdb->prepare( 'SELECT storage_key FROM %i', $wpdb->prefix . 'vifee_attachments' ) ) );
	foreach ( $tables as $table ) {
		$wpdb->query( $wpdb->prepare( 'DROP TABLE IF EXISTS %i', $table ) );
	}

	$uploads = wp_upload_dir( null, false );
	if ( is_array( $uploads ) && ! empty( $uploads['basedir'] ) && is_string( $uploads['basedir'] ) ) {
		vifee_uninstall_remove_dir( rtrim( $uploads['basedir'], '/\\' ) . '/vifee-private' );
	}

	wp_clear_scheduled_hook( 'vifee_daily_maintenance' );
	wp_clear_scheduled_hook( 'vifee_rekey_storage' );

	$options = array(
		'vifee_db_version',
		'vifee_delete_data_on_uninstall',
		'vifee_admin_access',
		'vifee_recovery_notified',
		'vifee_owners_locked_notified',
		'vifee_crypto_key',
		'vifee_token_key',
		'vifee_email_hash_key',
		'vifee_notification_mode',
		'vifee_notification_recipients',
		'vifee_notification_guest_replies',
		'vifee_mask_fields',
		'vifee_mask_text',
		'vifee_mask_selectors',
		'vifee_auto_screenshot',
		'vifee_widget_language',
		'vifee_pending_storage_cleanup',
		'vifee_last_digest_sent',
		'vifee_upgrade_failed',
	);
	foreach ( $options as $option ) {
		delete_option( $option );
	}

	$caps = array( 'read_vifee_feedback', 'manage_vifee_feedback', 'manage_vifee_review_links' );
	foreach ( array_keys( wp_roles()->roles ) as $role_key ) {
		$role = get_role( (string) $role_key );
		foreach ( null === $role ? array() : $caps as $cap ) {
			$role->remove_cap( $cap );
		}
	}
	foreach ( get_users( array( 'capability__in' => $caps ) ) as $user ) {
		foreach ( $caps as $cap ) {
			$user->remove_cap( $cap );
		}
	}

	/*
	 * Transients live half in the options table (with timeout twins) and half in
	 * a persistent object cache. The LIKE sweep removes every DB-backed one
	 * (rate-limit counters under vifee_rate_*, the upgrade lock); in-memory
	 * copies carry at most one hour of rate-limit state and die with the cache.
	 */
	$wpdb->query(
		"DELETE FROM {$wpdb->options}
		 WHERE option_name LIKE '\\_transient\\_vifee\\_%'
		    OR option_name LIKE '\\_transient\\_timeout\\_vifee\\_%'"
	);
	delete_transient( 'vifee_upgrade_lock' );
	wp_cache_delete( 'vifee_upgrade_lock', '' );

	return true;
}

$vifee_all_removed = true;
if ( is_multisite() ) {
	foreach ( get_sites(
		array(
			'fields' => 'ids',
			'number' => 0,
		)
	) as $vifee_site_id ) {
		switch_to_blog( (int) $vifee_site_id );
		$vifee_all_removed = vifee_uninstall_site() && $vifee_all_removed;
		restore_current_blog();
	}
} else {
	$vifee_all_removed = vifee_uninstall_site();
}

if ( $vifee_all_removed ) {
	// Pre-uploads installs and VIFEE_PRIVATE_DIR keep one directory for every site.
	vifee_uninstall_remove_dir( WP_CONTENT_DIR . '/vifee-private' );
	if ( defined( 'VIFEE_PRIVATE_DIR' ) && is_string( VIFEE_PRIVATE_DIR ) ) {
		vifee_uninstall_remove_dir( rtrim( VIFEE_PRIVATE_DIR, '/\\' ) );
	}
	// Per-user guided-tour progress; delete_metadata's $object_id=0 + $delete_all=true
	// removes this meta key for every user, not just the one running uninstall.
	delete_metadata( 'user', 0, 'vifee_tour_completed', '', true );
}
