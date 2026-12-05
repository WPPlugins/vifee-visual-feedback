<?php
declare(strict_types=1);

namespace Vifee\Infrastructure\Local;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

final class Schema {
	/**
	 * The columns a CREATE TABLE statement defines, by table. Relies on the one
	 * definition per line dbDelta() requires anyway.
	 *
	 * @return array<string, list<string>>
	 */
	public static function columns( string $statement ): array {
		if ( 1 !== preg_match( '/^\s*CREATE TABLE\s+(\S+)/i', $statement, $table ) ) {
			return array();
		}
		$columns = array();
		foreach ( (array) preg_split( '/\R/', $statement ) as $line ) {
			if ( 1 === preg_match( '/^\s*(\w+)\s/', $line, $word ) && ! in_array( strtoupper( $word[1] ), array( 'CREATE', 'PRIMARY', 'UNIQUE', 'KEY', 'INDEX', 'FULLTEXT', 'SPATIAL' ), true ) ) {
				$columns[] = $word[1];
			}
		}
		return array( $table[1] => $columns );
	}

	public function statements( array $tables, string $collate ): array {
		return array(
			$this->feedback( $tables['feedback'], $collate ),
			$this->replies( $tables['replies'], $collate ),
			$this->reviewers( $tables['reviewers'], $collate ),
			$this->review_links( $tables['review_links'], $collate ),
			$this->sessions( $tables['sessions'], $collate ),
			$this->attachments( $tables['attachments'], $collate ),
			$this->activity( $tables['activity'], $collate ),
		);
	}

	// page_key is TEXT, not varchar(2048), even though PageIdentity caps a URL
	// at 2048 bytes. Under utf8mb4 a varchar(2048) reserves 8194 bytes of the
	// clustered-index record, which pushed both feedback (9111 B) and
	// review_links (9273 B) past InnoDB's 8126-byte row limit. CREATE TABLE
	// still succeeded on ROW_FORMAT=DYNAMIC, so the overflow stayed invisible,
	// but MariaDB's instant-ALTER path validates the full theoretical record
	// and refused every DROP COLUMN on those tables — a future migration would
	// have failed silently, and a host defaulting to ROW_FORMAT=COMPACT could
	// not install the plugin at all. TEXT keeps only a 20-byte off-page pointer
	// in the row. Lookups are equality-only and the prefix index below is
	// unchanged, so nothing about the query plan moves.
	// dbDelta() requires exactly one field or key definition per line — a
	// multi-key line (e.g. "KEY a (a), KEY b (b)") parses fine as CREATE TABLE
	// on first activation, but its line-based diff on every later request
	// misreads the extra keys as literal "KEY" column names when generating
	// ALTER TABLE, producing invalid SQL that MySQL rejects and WordPress logs
	// as a database error — silently, on every single page load.
	private function feedback( string $table, string $collate ): string {
		return "CREATE TABLE $table (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			uuid char(36) NOT NULL,
			page_key text NOT NULL,
			canonical_url text NOT NULL,
			anchor_json longtext NOT NULL,
			content text NOT NULL,
			status varchar(32) NOT NULL DEFAULT 'open',
			priority varchar(32) NOT NULL DEFAULT 'normal',
			issue_type varchar(32) NOT NULL DEFAULT '',
			author_reviewer_id bigint(20) unsigned NOT NULL,
			metadata_json longtext NOT NULL,
			record_version bigint(20) unsigned NOT NULL DEFAULT 1,
			assignee_wp_user_id bigint(20) unsigned DEFAULT NULL,
			due_date_utc datetime DEFAULT NULL,
			idempotency_hash char(64) NOT NULL,
			created_at_utc datetime NOT NULL,
			updated_at_utc datetime NOT NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY uuid (uuid),
			UNIQUE KEY actor_idempotency (author_reviewer_id,idempotency_hash),
			KEY page_key (page_key(191)),
			KEY status (status),
			KEY priority (priority),
			KEY issue_type (issue_type),
			KEY created_at (created_at_utc,id)
		) $collate;";
	}

	private function replies( string $table, string $collate ): string {
		return "CREATE TABLE $table (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			uuid char(36) NOT NULL,
			feedback_id bigint(20) unsigned NOT NULL,
			author_reviewer_id bigint(20) unsigned NOT NULL,
			content text NOT NULL,
			idempotency_hash char(64) NOT NULL,
			created_at_utc datetime NOT NULL,
			updated_at_utc datetime NOT NULL,
			edited_at_utc datetime NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY uuid (uuid),
			UNIQUE KEY actor_idempotency (author_reviewer_id,idempotency_hash),
			KEY feedback_id (feedback_id)
		) $collate;";
	}

	private function reviewers( string $table, string $collate ): string {
		return "CREATE TABLE $table (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			uuid char(36) NOT NULL,
			wp_user_id bigint(20) unsigned NULL,
			display_name varchar(80) NOT NULL,
			email_hash char(64) NULL,
			email_ciphertext text NULL,
			unsubscribed_at_utc datetime NULL,
			email_confirmation_sent_at_utc datetime NULL,
			email_confirmed_at_utc datetime NULL,
			created_at_utc datetime NOT NULL,
			updated_at_utc datetime NOT NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY uuid (uuid),
			UNIQUE KEY wp_user_id (wp_user_id),
			KEY email_hash (email_hash)
		) $collate;";
	}

	private function review_links( string $table, string $collate ): string {
		return "CREATE TABLE $table (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			uuid char(36) NOT NULL,
			token_hash char(64) NOT NULL,
			created_by_wp_user_id bigint(20) unsigned NOT NULL,
			recipient_name varchar(120) NOT NULL DEFAULT '',
			can_view tinyint(1) NOT NULL DEFAULT 1,
			can_comment tinyint(1) NOT NULL DEFAULT 1,
			widget_mode varchar(20) NOT NULL DEFAULT 'comment',
			scope varchar(20) NOT NULL DEFAULT 'site',
			page_key text NULL,
			expires_at_utc datetime NULL,
			revoked_at_utc datetime NULL,
			created_at_utc datetime NOT NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY uuid (uuid),
			UNIQUE KEY token_hash (token_hash),
			KEY expires_at_utc (expires_at_utc)
		) $collate;";
	}

	private function sessions( string $table, string $collate ): string {
		return "CREATE TABLE $table (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			uuid char(36) NOT NULL,
			review_link_id bigint(20) unsigned NOT NULL,
			reviewer_id bigint(20) unsigned NOT NULL,
			secret_hash char(64) NOT NULL,
			csrf_hash char(64) NOT NULL,
			expires_at_utc datetime NOT NULL,
			created_at_utc datetime NOT NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY uuid (uuid),
			UNIQUE KEY secret_hash (secret_hash),
			KEY review_link_id (review_link_id),
			KEY reviewer_id (reviewer_id),
			KEY expires_at_utc (expires_at_utc)
		) $collate;";
	}

	private function attachments( string $table, string $collate ): string {
		return "CREATE TABLE $table (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			uuid char(36) NOT NULL,
			owner_reviewer_id bigint(20) unsigned NOT NULL,
			feedback_id bigint(20) unsigned NULL,
			reply_id bigint(20) unsigned NULL,
			state varchar(20) NOT NULL DEFAULT 'temporary',
			storage_key varchar(255) NOT NULL,
			filename varchar(255) NOT NULL,
			mime_type varchar(64) NOT NULL,
			byte_size bigint(20) unsigned NOT NULL,
			width int(10) unsigned NOT NULL,
			height int(10) unsigned NOT NULL,
			created_at_utc datetime NOT NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY uuid (uuid),
			UNIQUE KEY storage_key (storage_key),
			KEY owner_reviewer_id (owner_reviewer_id),
			KEY feedback_id (feedback_id),
			KEY reply_id (reply_id),
			KEY state_created (state,created_at_utc)
		) $collate;";
	}

	private function activity( string $table, string $collate ): string {
		return "CREATE TABLE $table (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			uuid char(36) NOT NULL,
			feedback_id bigint(20) unsigned NOT NULL,
			actor_reviewer_id bigint(20) unsigned NULL,
			actor_wp_user_id bigint(20) unsigned NULL,
			event_type varchar(64) NOT NULL,
			payload_json longtext NOT NULL,
			created_at_utc datetime NOT NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY uuid (uuid),
			KEY feedback_created (feedback_id,created_at_utc),
			KEY event_type (event_type),
			KEY actor_reviewer_id (actor_reviewer_id)
		) $collate;";
	}
}
