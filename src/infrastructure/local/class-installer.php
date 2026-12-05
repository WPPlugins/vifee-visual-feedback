<?php
/** Database lifecycle. @package Vifee */
declare(strict_types=1);
namespace Vifee\Infrastructure\Local;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use RuntimeException;
use Throwable;
use Vifee\Infrastructure\WordPress\AccessSettings;
use Vifee\Infrastructure\WordPress\NotificationDispatcher;
use Vifee\Infrastructure\WordPress\PersistentKey;
use Vifee\Infrastructure\WordPress\WpPrivateDataCipher;
use Vifee\Infrastructure\WordPress\WpSecretService;

final class Installer {
	/** How long a failed upgrade waits before the next try: its lock simply stays until it expires. */
	public const UPGRADE_RETRY_SECONDS = 300;

	/** Small options read on nearly every request; see upgrade_to_v15(). */
	public const AUTOLOADED_OPTIONS = array(
		WpPrivateDataCipher::OPTION_NAME,
		WpSecretService::OPTION_NAME,
		LocalReviewerRepository::EMAIL_HASH_KEY_OPTION,
		NotificationDispatcher::OPTION_MODE,
		NotificationDispatcher::OPTION_RECIPIENTS,
		NotificationDispatcher::OPTION_GUEST,
	);

	/**
	 * A network-wide activation fires once, on the main site; the subsites
	 * already carrying a schema version would otherwise never get their cron
	 * back after a network-wide deactivation cleared it.
	 */
	public function activate( bool $network_wide = false ): void {
		if ( ! is_multisite() || ! $network_wide ) {
			$fresh = false === get_option( 'vifee_db_version' );
			$this->ensure_site();
			if ( $fresh ) {
				AccessSettings::seed_owner( get_current_user_id() );
			}
			return;
		}
		foreach ( get_sites(
			array(
				'fields' => 'ids',
				'number' => 0,
			)
		) as $site_id ) {
			switch_to_blog( (int) $site_id );
			// Only the schedule that deactivation cleared; a site without Vifee yet
			// installs on its first request (maybe_upgrade), not all in this one.
			if ( false !== get_option( 'vifee_db_version' ) && ! wp_next_scheduled( 'vifee_daily_maintenance' ) ) {
				wp_schedule_event( time() + HOUR_IN_SECONDS, 'daily', 'vifee_daily_maintenance' );
			}
			restore_current_blog();
		}
	}

	/** Everything one site needs; subsites of a network reach it through maybe_upgrade() on their first request. */
	private function ensure_site(): void {
		$this->install_schema();
		// Both long-lived keys are seeded here so no ordinary request ever has
		// to generate one, and so neither depends on a rotatable WordPress salt.
		PersistentKey::ensure( WpPrivateDataCipher::OPTION_NAME );
		PersistentKey::ensure( WpSecretService::OPTION_NAME );
		// GDPR erase/export find reviewers by an HMAC of their e-mail; that
		// key must survive salt rotations exactly like the cipher/token keys.
		PersistentKey::ensure( LocalReviewerRepository::EMAIL_HASH_KEY_OPTION );
		AccessSettings::grant_administrator();
		if ( ! wp_next_scheduled( 'vifee_daily_maintenance' ) ) {
			wp_schedule_event( time() + HOUR_IN_SECONDS, 'daily', 'vifee_daily_maintenance' );
		} }
	public function deactivate( bool $network_wide = false ): void {
		if ( ! is_multisite() || ! $network_wide ) {
			self::clear_schedules();
			return;
		}
		foreach ( get_sites(
			array(
				'fields' => 'ids',
				'number' => 0,
			)
		) as $site_id ) {
			switch_to_blog( (int) $site_id );
			self::clear_schedules();
			restore_current_blog();
		}
	}

	private static function clear_schedules(): void {
		wp_clear_scheduled_hook( 'vifee_daily_maintenance' );
		wp_clear_scheduled_hook( StorageRekeyMigration::HOOK );
	}
	public function maybe_upgrade(): void {
		if ( VIFEE_DB_VERSION === get_option( 'vifee_db_version' ) ) {
			return;
		}
		// Only the first of two concurrent requests hitting `plugins_loaded` at
		// once should run dbDelta() and the migrations; the loser waits
		// for the winner instead of racing it. `wp_cache_add()` is atomic on a
		// persistent object cache; the transient fallback narrows the race
		// window even though it is not perfectly atomic.
		$lock_key = 'vifee_upgrade_lock';
		$got_lock = wp_using_ext_object_cache()
			? wp_cache_add( $lock_key, 1, '', self::UPGRADE_RETRY_SECONDS )
			: ( false === get_transient( $lock_key ) && false !== set_transient( $lock_key, 1, self::UPGRADE_RETRY_SECONDS ) );
		if ( ! $got_lock ) {
			return;
		}
		try {
			$installed = get_option( 'vifee_db_version' );
			if ( false === $installed ) {
				$this->ensure_site();
			} elseif ( VIFEE_DB_VERSION !== $installed ) {
				$this->install_schema();
				AccessSettings::grant_administrator();
			}
			delete_transient( $lock_key );
			wp_cache_delete( $lock_key, '' );
		} catch ( Throwable $error ) {
			// A failed schema upgrade must not take the whole site down or re-run
			// on every request: log it, surface an admin notice, and keep the
			// lock, so the next try comes when it expires.
			error_log( '[vifee] schema upgrade failed: ' . $error->getMessage() ); // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_error_log -- plugins_loaded runs before any logger exists.
			update_option( 'vifee_upgrade_failed', $error->getMessage(), false );
		}
	}
	/**
	 * A fresh install gets the current schema from dbDelta() and runs no migration.
	 * The first public build shipped schema 11, so nothing older has a migration.
	 */
	private function install_schema(): void {
		global $wpdb;
		$previous = (string) get_option( 'vifee_db_version', '0' );
		require_once ABSPATH . 'wp-admin/includes/upgrade.php';
		$tables     = ( new TableRegistry() )->all( $wpdb->prefix );
		$statements = $this->schema( $tables, $wpdb->get_charset_collate() );
		foreach ( $statements as $statement ) {
			dbDelta( $statement );
		}
		$this->assert_tables_exist( $tables );
		$this->assert_columns_exist( $wpdb, $statements );
		/**
		 * Fires after the plugin's own tables have been created or updated.
		 *
		 * Add-ons create their tables here so they exist on activation and after
		 * every schema upgrade, without hooking activation separately.
		 *
		 * @param array<string,string> $tables  Table name by logical key.
		 * @param string               $collate Charset/collate clause.
		 */
		do_action( 'vifee_after_install_schema', $tables, $wpdb->get_charset_collate() );
		if ( '0' === $previous ) {
			update_option( 'vifee_db_version', VIFEE_DB_VERSION, true );
			delete_option( 'vifee_upgrade_failed' );
			return;
		}
		if ( version_compare( $previous, '12', '<' ) ) {
			$this->upgrade_to_v12( $wpdb, $wpdb->prefix . 'vifee_' );
		}
		if ( version_compare( $previous, '13', '<' ) ) {
			$this->upgrade_to_v13( $wpdb, $tables );
		}
		if ( version_compare( $previous, '15', '<' ) ) {
			$this->upgrade_to_v15();
		}
		update_option( 'vifee_db_version', VIFEE_DB_VERSION, true );
		// Activation installs too, so the notice of an earlier failed upgrade must not outlive this success.
		delete_option( 'vifee_upgrade_failed' );
	}
	public function schema( array $tables, string $collate ): array {
		/**
		 * Filters the CREATE TABLE statements passed to dbDelta().
		 *
		 * Prefer `vifee_after_install_schema` for add-on tables; this filter is
		 * for altering the core statements themselves.
		 *
		 * @param string[]             $statements dbDelta-compatible statements.
		 * @param array<string,string> $tables     Table name by logical key.
		 * @param string               $collate    Charset/collate clause.
		 */
		return apply_filters( 'vifee_schema_statements', ( new Schema() )->statements( $tables, $collate ), $tables, $collate ); }

	/** v12: the tag tables were never read or written by any release; drop them. */
	private function upgrade_to_v12( \wpdb $wpdb, string $base ): void {
		foreach ( array( 'feedback_tags', 'tags' ) as $suffix ) {
			$wpdb->query( $wpdb->prepare( 'DROP TABLE IF EXISTS %i', $base . $suffix ) );
		}
	}

	/** v13: drop the never-updated sessions.last_seen_at_utc; attachment files are rekeyed in the background. */
	private function upgrade_to_v13( \wpdb $wpdb, array $tables ): void {
		if ( $this->column_exists( $wpdb, $tables['sessions'], 'last_seen_at_utc' )
			&& false === $wpdb->query( $wpdb->prepare( 'ALTER TABLE %i DROP COLUMN last_seen_at_utc', $tables['sessions'] ) ) ) {
			throw new RuntimeException( 'Dropping sessions.last_seen_at_utc failed.' );
		}
		if ( ! wp_next_scheduled( StorageRekeyMigration::HOOK ) ) {
			wp_schedule_single_event( time(), StorageRekeyMigration::HOOK );
		}
	}

	/**
	 * v15: the three persistent keys and the notification settings are read
	 * on practically every REST and guest request; stored without autoload
	 * each cost a query per request on sites without an object cache.
	 */
	private function upgrade_to_v15(): void {
		wp_set_option_autoload_values( array_fill_keys( self::AUTOLOADED_OPTIONS, true ) );
	}

	private function column_exists( \wpdb $wpdb, string $table, string $column ): bool {
		$found = $wpdb->get_results(
			$wpdb->prepare( 'SHOW COLUMNS FROM %i LIKE %s', $table, $column ),
			ARRAY_A
		);
		return is_array( $found ) && array() !== $found;
	}

	private function assert_tables_exist( array $tables ): void {
		global $wpdb;
		$missing = array();
		foreach ( $tables as $table ) {
			$found = $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $wpdb->esc_like( $table ) ) );
			// lower_case_table_names 1 and 2 report a mixed-case prefix in lower case.
			if ( ! is_string( $found ) || 0 !== strcasecmp( $found, $table ) ) {
				$missing[] = $table;
			}
		}
		if ( array() !== $missing ) {
			throw new RuntimeException(
				// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- developer-facing diagnostic listing internal table names, never user input.
				'Vifee schema incomplete after dbDelta; missing tables: ' . implode( ', ', $missing )
				. '. Check the database errors logged above this entry.'
			);
		}
	}

	/**
	 * dbDelta() reports nothing when an ALTER fails, and the version saved after
	 * it would stop the upgrade from ever being tried again.
	 *
	 * @param string[] $statements
	 */
	private function assert_columns_exist( \wpdb $wpdb, array $statements ): void {
		$missing = array();
		foreach ( $statements as $statement ) {
			foreach ( Schema::columns( $statement ) as $table => $columns ) {
				foreach ( $columns as $column ) {
					if ( ! $this->column_exists( $wpdb, $table, $column ) ) {
						$missing[] = $table . '.' . $column;
					}
				}
			}
		}
		if ( array() !== $missing ) {
			throw new RuntimeException(
				// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- developer-facing diagnostic listing internal column names, never user input.
				'Vifee schema incomplete after dbDelta; missing columns: ' . implode( ', ', $missing )
				. '. Check the database errors logged above this entry.'
			);
		}
	}

	public function render_upgrade_failure_notice(): void {
		if ( '' === (string) get_option( 'vifee_upgrade_failed', '' ) || ! current_user_can( 'manage_options' ) ) {
			return;
		}
		printf(
			'<div class="notice notice-error is-dismissible"><p>%s</p></div>',
			esc_html__( 'Vifee Visual Feedback could not complete its database upgrade; feedback features may misbehave until it succeeds. Details are in the server error log.', 'vifee-visual-feedback' )
		);
	}
}
