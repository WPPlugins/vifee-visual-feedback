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
			$this->ensure_site();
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
		// once should run dbDelta() and the legacy migration; the loser waits
		// for the winner instead of racing it. `wp_cache_add()` is atomic on a
		// persistent object cache; the transient fallback narrows the race
		// window even though it is not perfectly atomic.
		$lock_key = 'vifee_upgrade_lock';
		$got_lock = wp_using_ext_object_cache()
			? wp_cache_add( $lock_key, 1, '', 60 )
			: ( false === get_transient( $lock_key ) && false !== set_transient( $lock_key, 1, 60 ) );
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
			delete_option( 'vifee_upgrade_failed' );
		} catch ( Throwable $error ) {
			// A failed schema upgrade must not take the whole site down on
			// every request: log it once, surface an admin notice, and let
			// the next request retry the upgrade.
			error_log( '[vifee] schema upgrade failed: ' . $error->getMessage() ); // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_error_log -- plugins_loaded runs before any logger exists.
			update_option( 'vifee_upgrade_failed', $error->getMessage(), false );
		} finally {
			delete_transient( $lock_key );
			wp_cache_delete( $lock_key, '' );
		}
	}
	/** A fresh install gets the current schema from dbDelta() and runs no migration. */
	private function install_schema(): void {
		global $wpdb;
		$previous = (string) get_option( 'vifee_db_version', '0' );
		require_once ABSPATH . 'wp-admin/includes/upgrade.php';
		$tables = ( new TableRegistry() )->all( $wpdb->prefix );
		foreach ( $this->schema( $tables, $wpdb->get_charset_collate() ) as $statement ) {
			dbDelta( $statement );
		}
		$this->assert_tables_exist( $tables );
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
			return;
		}
		if ( version_compare( $previous, '2', '<' ) ) {
			( new LegacyAnchorResetMigration( $wpdb, $tables, new PrivateBinaryStorage( $this->filesystem(), PrivateStoragePath::resolve() ) ) )->run();
		}
		if ( version_compare( $previous, '6', '<' ) ) {
			$this->normalize_page_key_scheme( $wpdb, $tables['feedback'] );
		}
		if ( version_compare( $previous, '7', '<' ) ) {
			$this->upgrade_to_v7( $wpdb, $tables );
		}
		if ( version_compare( $previous, '8', '<' ) ) {
			$this->uniquify_wp_user_index( $wpdb, $tables['reviewers'] );
		}
		if ( version_compare( $previous, '9', '<' ) ) {
			$this->upgrade_to_v9( $wpdb, $tables );
		}
		if ( version_compare( $previous, '10', '<' ) ) {
			$this->upgrade_to_v10( $wpdb, $tables );
		}
		if ( version_compare( $previous, '11', '<' ) ) {
			$this->upgrade_to_v11( $wpdb, $tables );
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
	}
	/**
	 * Pages are matched by page_key, which used to include the scheme —
	 * http and https copies of the same page were treated as different pages,
	 * splitting one thread in two. Existing rows are rewritten to the new
	 * scheme-less key so old feedback still matches its page after upgrading.
	 */
	private function normalize_page_key_scheme( \wpdb $wpdb, string $feedback_table ): void {
		$rows = $wpdb->get_results(
			$wpdb->prepare( 'SELECT id, page_key FROM %i WHERE page_key LIKE %s OR page_key LIKE %s', $feedback_table, 'http://%', 'https://%' ),
			ARRAY_A
		);
		foreach ( is_array( $rows ) ? $rows : array() as $row ) {
			$normalized = preg_replace( '~^https?://~i', '', (string) $row['page_key'] );
			if ( null === $normalized || $normalized === $row['page_key'] ) {
				continue;
			}
			$wpdb->update( $feedback_table, array( 'page_key' => $normalized ), array( 'id' => (int) $row['id'] ), array( '%s' ), array( '%d' ) );
		}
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
	private function filesystem(): \WP_Filesystem_Base {
		global $wp_filesystem;
		require_once ABSPATH . 'wp-admin/includes/file.php';
		WP_Filesystem();
		if ( ! $wp_filesystem instanceof \WP_Filesystem_Base ) {
			throw new RuntimeException( 'WordPress filesystem is unavailable.' );
		} return $wp_filesystem; }

	/**
	 * v7 re-keys stored e-mail hashes onto the new durable key (they were
	 * salt-derived before). It used to also widen page_key to varchar(2048),
	 * but dbDelta() has already changed the column to TEXT by the time this
	 * runs, and re-widening it to varchar(2048) is exactly the row-size
	 * overflow v11 exists to undo — on a ROW_FORMAT=COMPACT host the ALTER
	 * failed and aborted the whole upgrade.
	 */
	private function upgrade_to_v7( \wpdb $wpdb, array $tables ): void {
		$this->rehash_reviewer_emails( $wpdb, $tables['reviewers'] );
	}

	/**
	 * Two parallel first requests from the same WP user used to create two
	 * reviewer rows (plain KEY), permanently splitting one author into two
	 * identities. Deduplicate whatever a pre-UNIQUE install accumulated
	 * (keep the lowest id), then swap the index type — dbDelta adds indexes
	 * but never changes an existing one.
	 */
	private function uniquify_wp_user_index( \wpdb $wpdb, string $reviewers_table ): void {
		$deduped = $wpdb->query(
			$wpdb->prepare(
				'DELETE r1 FROM %i r1 INNER JOIN %i r2 ON r1.wp_user_id = r2.wp_user_id AND r1.id > r2.id WHERE r1.wp_user_id IS NOT NULL',
				array( $reviewers_table, $reviewers_table )
			)
		);
		if ( false === $deduped ) {
			throw new RuntimeException( 'Deduplicating reviewer identities failed.' );
		}
		$altered = $wpdb->query(
			$wpdb->prepare( 'ALTER TABLE %i DROP INDEX wp_user_id, ADD UNIQUE KEY wp_user_id (wp_user_id)', array( $reviewers_table ) )
		);
		if ( false === $altered ) {
			throw new RuntimeException( 'Making reviewers.wp_user_id unique failed.' );
		}
	}

	/**
	 * v9: manager triage fields — a single assignee (WP user) and a due date,
	 * both nullable because neither is part of reviewer-created feedback.
	 */
	private function upgrade_to_v9( \wpdb $wpdb, array $tables ): void {
		if ( ! $this->column_exists( $wpdb, $tables['feedback'], 'assignee_wp_user_id' ) ) {
			$added = $wpdb->query( $wpdb->prepare( 'ALTER TABLE %i ADD COLUMN assignee_wp_user_id bigint(20) unsigned DEFAULT NULL', $tables['feedback'] ) );
			if ( false === $added ) {
				throw new RuntimeException( 'Adding feedback.assignee_wp_user_id failed.' );
			}
		}
		if ( ! $this->column_exists( $wpdb, $tables['feedback'], 'due_date_utc' ) ) {
			$added = $wpdb->query( $wpdb->prepare( 'ALTER TABLE %i ADD COLUMN due_date_utc datetime DEFAULT NULL', $tables['feedback'] ) );
			if ( false === $added ) {
				throw new RuntimeException( 'Adding feedback.due_date_utc failed.' );
			}
		}
	}

	/**
	 * v10: guest-link rights/mode/scope. Every default mirrors the old
	 * behaviour — full rights, comment mode, site scope, no page binding —
	 * so existing links keep working unchanged without any row rewrite.
	 */
	private function upgrade_to_v10( \wpdb $wpdb, array $tables ): void {
		if ( ! $this->column_exists( $wpdb, $tables['review_links'], 'can_view' ) ) {
			$added = $wpdb->query( $wpdb->prepare( 'ALTER TABLE %i ADD COLUMN can_view tinyint(1) NOT NULL DEFAULT 1', $tables['review_links'] ) );
			if ( false === $added ) {
				throw new RuntimeException( 'Adding review_links.can_view failed.' );
			}
		}
		if ( ! $this->column_exists( $wpdb, $tables['review_links'], 'can_comment' ) ) {
			$added = $wpdb->query( $wpdb->prepare( 'ALTER TABLE %i ADD COLUMN can_comment tinyint(1) NOT NULL DEFAULT 1', $tables['review_links'] ) );
			if ( false === $added ) {
				throw new RuntimeException( 'Adding review_links.can_comment failed.' );
			}
		}
		if ( ! $this->column_exists( $wpdb, $tables['review_links'], 'widget_mode' ) ) {
			$added = $wpdb->query( $wpdb->prepare( "ALTER TABLE %i ADD COLUMN widget_mode varchar(20) NOT NULL DEFAULT 'comment'", $tables['review_links'] ) );
			if ( false === $added ) {
				throw new RuntimeException( 'Adding review_links.widget_mode failed.' );
			}
		}
		if ( ! $this->column_exists( $wpdb, $tables['review_links'], 'scope' ) ) {
			$added = $wpdb->query( $wpdb->prepare( "ALTER TABLE %i ADD COLUMN scope varchar(20) NOT NULL DEFAULT 'site'", $tables['review_links'] ) );
			if ( false === $added ) {
				throw new RuntimeException( 'Adding review_links.scope failed.' );
			}
		}
		if ( ! $this->column_exists( $wpdb, $tables['review_links'], 'page_key' ) ) {
			$added = $wpdb->query( $wpdb->prepare( 'ALTER TABLE %i ADD COLUMN page_key varchar(2048) NULL DEFAULT NULL', $tables['review_links'] ) );
			if ( false === $added ) {
				throw new RuntimeException( 'Adding review_links.page_key failed.' );
			}
		}
	}

	/**
	 * v11: page_key becomes TEXT on both tables that carry it.
	 *
	 * varchar(2048) under utf8mb4 reserves 8194 bytes inside the clustered
	 * index record. That put feedback at 9111 bytes and review_links at 9273,
	 * both over InnoDB's 8126-byte row limit. ROW_FORMAT=DYNAMIC let CREATE
	 * TABLE through anyway, so installs worked and the overflow went unnoticed,
	 * but MariaDB's instant-ALTER path checks the full theoretical record: every
	 * DROP COLUMN on those tables failed with "Row size too large", and a host
	 * defaulting to ROW_FORMAT=COMPACT would have failed the install outright.
	 *
	 * TEXT stores a 20-byte off-page pointer instead. The 2048-byte URL cap in
	 * PageIdentity is unchanged, page_key is only ever compared for equality,
	 * and feedback's KEY page_key (page_key(191)) prefix index survives the
	 * MODIFY untouched, so no query plan changes.
	 */
	private function upgrade_to_v11( \wpdb $wpdb, array $tables ): void {
		if ( false === $wpdb->query( $wpdb->prepare( 'ALTER TABLE %i MODIFY page_key text NOT NULL', $tables['feedback'] ) ) ) {
			throw new RuntimeException( 'Converting feedback.page_key to TEXT failed: ' . $wpdb->last_error ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- developer-facing diagnostic; the message is a literal plus the database driver's own error string, never user input.
		}
		if ( false === $wpdb->query( $wpdb->prepare( 'ALTER TABLE %i MODIFY page_key text NULL', $tables['review_links'] ) ) ) {
			throw new RuntimeException( 'Converting review_links.page_key to TEXT failed: ' . $wpdb->last_error ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- developer-facing diagnostic; the message is a literal plus the database driver's own error string, never user input.
		}
	}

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

	private function rehash_reviewer_emails( \wpdb $wpdb, string $reviewers_table ): void {
		$key    = PersistentKey::bytes( LocalReviewerRepository::EMAIL_HASH_KEY_OPTION );
		$cipher = new WpPrivateDataCipher();
		$rows   = $wpdb->get_results(
			$wpdb->prepare( 'SELECT id, email_ciphertext FROM %i WHERE email_ciphertext IS NOT NULL', $reviewers_table ),
			ARRAY_A
		);
		foreach ( is_array( $rows ) ? $rows : array() as $row ) {
			$email = $cipher->decrypt( (string) $row['email_ciphertext'] );
			if ( ! is_string( $email ) || '' === $email ) {
				continue; // Undecryptable under the current cipher key: its lookup was already dead.
			}
			$wpdb->update(
				$reviewers_table,
				array( 'email_hash' => hash_hmac( 'sha256', strtolower( $email ), $key ) ),
				array( 'id' => (int) $row['id'] ),
				array( '%s' ),
				array( '%d' )
			);
		}
	}

	private function assert_tables_exist( array $tables ): void {
		global $wpdb;
		$missing = array();
		foreach ( $tables as $table ) {
			if ( $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $table ) ) !== $table ) {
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
