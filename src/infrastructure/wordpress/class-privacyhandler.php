<?php
/**
 * WordPress Privacy API integration (personal data exporter/eraser).
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Infrastructure\WordPress;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use RuntimeException;
use Vifee\Infrastructure\Local\LocalStorageCleanupQueue;
use Vifee\Infrastructure\Local\LocalReviewerRepository;
use Vifee\Infrastructure\Local\PrivateBinaryStorage;
use Vifee\Infrastructure\Local\PrivateStoragePath;
use Vifee\Infrastructure\Local\TableRegistry;
use Vifee\Infrastructure\Local\WpdbTransactionManager;

/**
 * Vifee stores a reviewer's display name, an optional encrypted email
 * address, technical browser data and screenshots. This registers the
 * exporter and eraser WordPress's Tools > Export/Erase Personal Data
 * screens require for any plugin that collects personal data.
 *
 * Erasure semantics: the reviewer's profile is anonymized in place (threads
 * written by OTHER people stay intact), every screenshot/file the reviewer
 * uploaded is deleted from disk, and the reviewer's own text is replaced by
 * a removal notice — nothing identifying the requester survives.
 */
final class PrivacyHandler {
	private const REMOVED_CONTENT_NOTICE = '[Content removed under a data-erasure request]';

	public function register(): void {
		add_filter( 'wp_privacy_personal_data_exporters', array( $this, 'register_exporter' ) );
		add_filter( 'wp_privacy_personal_data_erasers', array( $this, 'register_eraser' ) );
		// Once the account is gone, its email no longer leads to the profile:
		// detach and anonymize it now. On multisite core fires
		// remove_user_from_blog inside each site, deleted_user only once.
		add_action( 'deleted_user', array( $this, 'forget_wp_user' ) );
		add_action( 'remove_user_from_blog', array( $this, 'forget_wp_user' ) );
	}

	/**
	 * The reviewer profile of a deleted (or removed) WordPress account keeps
	 * its feedback but no name and no link to the numeric ID, which a later
	 * account could otherwise inherit.
	 */
	public function forget_wp_user( int $user_id ): void {
		global $wpdb;
		$tables = ( new TableRegistry() )->all( $wpdb->prefix );
		$wpdb->query( $wpdb->prepare( 'UPDATE %i SET display_name = %s, wp_user_id = NULL, email_hash = NULL, email_ciphertext = NULL, updated_at_utc = %s WHERE wp_user_id = %d', $tables['reviewers'], __( 'Removed reviewer', 'vifee-visual-feedback' ), gmdate( 'Y-m-d H:i:s' ), $user_id ) );
		$wpdb->query( $wpdb->prepare( 'UPDATE %i SET assignee_wp_user_id = NULL WHERE assignee_wp_user_id = %d', $tables['feedback'], $user_id ) );
		$wpdb->query( $wpdb->prepare( 'UPDATE %i SET actor_wp_user_id = NULL WHERE actor_wp_user_id = %d', $tables['activity'], $user_id ) );
	}

	public function register_exporter( array $exporters ): array {
		$exporters['vifee-visual-feedback'] = array(
			'exporter_friendly_name' => __( 'Vifee Visual Feedback', 'vifee-visual-feedback' ),
			'callback'               => array( $this, 'export' ),
		);
		return $exporters;
	}

	public function register_eraser( array $erasers ): array {
		$erasers['vifee-visual-feedback'] = array(
			'eraser_friendly_name' => __( 'Vifee Visual Feedback', 'vifee-visual-feedback' ),
			'callback'             => array( $this, 'erase' ),
		);
		return $erasers;
	}

	/** @return array{data: array<int, array{group_id: string, group_label: string, item_id: string, data: array<int, array{name:string,value:string}>}>, done: bool} */
	public function export( string $email_address, int $page = 1 ): array { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundAfterLastUsed -- $page is mandated by the wp_privacy_personal_data_exporters callback signature; this exporter always returns every row in one pass (done => true), so it never paginates.
		global $wpdb;
		$rows = $this->find_reviewers_by_email( $email_address );
		$data = array();
		foreach ( $rows as $row ) {
			$data[] = array(
				'group_id'    => 'vifee-reviewer',
				'group_label' => __( 'Vifee reviewer profile', 'vifee-visual-feedback' ),
				'item_id'     => 'vifee-reviewer-' . $row['uuid'],
				'data'        => array(
					array(
						'name'  => __( 'Display name', 'vifee-visual-feedback' ),
						'value' => (string) $row['display_name'],
					),
					array(
						'name'  => __( 'Email address', 'vifee-visual-feedback' ),
						'value' => $email_address,
					),
					array(
						'name'  => __( 'First seen', 'vifee-visual-feedback' ),
						'value' => (string) $row['created_at_utc'],
					),
				),
			);
		}
		if ( array() === $rows ) {
			return array(
				'data' => $data,
				'done' => true,
			);
		}

		$tables       = ( new TableRegistry() )->all( $wpdb->prefix );
		$owner_ids    = array_map( static fn ( array $row ): int => (int) $row['id'], $rows );
		$placeholders = implode( ', ', array_fill( 0, count( $owner_ids ), '%d' ) );

		// phpcs:ignore WordPress.DB.PreparedSQLPlaceholders.ReplacementsWrongNumber -- runtime-built replacement arrays (one value per %d/%i token) defeat this sniff.
		$feedback_rows = $wpdb->get_results(
			$wpdb->prepare(
				// phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- $placeholders is a fixed run of %d tokens, not user input.
				"SELECT f.uuid, f.canonical_url, f.page_key, f.content, f.status, f.priority, f.created_at_utc FROM %i f WHERE f.author_reviewer_id IN ($placeholders) ORDER BY f.id ASC",
				array_merge( array( $tables['feedback'] ), $owner_ids )
			),
			ARRAY_A
		);
		foreach ( is_array( $feedback_rows ) ? $feedback_rows : array() as $fb ) {
			$data[] = array(
				'group_id'    => 'vifee-feedback',
				'group_label' => __( 'Vifee feedback submitted', 'vifee-visual-feedback' ),
				'item_id'     => 'vifee-feedback-' . $fb['uuid'],
				'data'        => array(
					array(
						'name'  => __( 'Page URL', 'vifee-visual-feedback' ),
						'value' => (string) $fb['canonical_url'],
					),
					array(
						'name'  => __( 'Comment', 'vifee-visual-feedback' ),
						'value' => (string) $fb['content'],
					),
					array(
						'name'  => __( 'Status', 'vifee-visual-feedback' ),
						'value' => (string) $fb['status'],
					),
					array(
						'name'  => __( 'Submitted at (UTC)', 'vifee-visual-feedback' ),
						'value' => (string) $fb['created_at_utc'],
					),
				),
			);
		}

		// phpcs:ignore WordPress.DB.PreparedSQLPlaceholders.ReplacementsWrongNumber -- see above.
		$reply_rows = $wpdb->get_results(
			$wpdb->prepare( // phpcs:ignore WordPress.DB.PreparedSQLPlaceholders.ReplacementsWrongNumber -- runtime-built replacement array; one value per %i/%s/%d token.
				// phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- see above.
				"SELECT r.uuid, r.content, r.created_at_utc, f.uuid AS feedback_uuid FROM %i r INNER JOIN %i f ON f.id = r.feedback_id WHERE r.author_reviewer_id IN ($placeholders) ORDER BY r.id ASC",
				array_merge( array( $tables['replies'], $tables['feedback'] ), $owner_ids )
			),
			ARRAY_A
		);
		foreach ( is_array( $reply_rows ) ? $reply_rows : array() as $rp ) {
			$data[] = array(
				'group_id'    => 'vifee-replies',
				'group_label' => __( 'Vifee replies written', 'vifee-visual-feedback' ),
				'item_id'     => 'vifee-reply-' . $rp['uuid'],
				'data'        => array(
					array(
						'name'  => __( 'On feedback', 'vifee-visual-feedback' ),
						'value' => (string) $rp['feedback_uuid'],
					),
					array(
						'name'  => __( 'Reply', 'vifee-visual-feedback' ),
						'value' => (string) $rp['content'],
					),
					array(
						'name'  => __( 'Written at (UTC)', 'vifee-visual-feedback' ),
						'value' => (string) $rp['created_at_utc'],
					),
				),
			);
		}

		// phpcs:ignore WordPress.DB.PreparedSQLPlaceholders.ReplacementsWrongNumber -- see above.
		$attachment_rows = $wpdb->get_results(
			$wpdb->prepare(
				// phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- see above.
				"SELECT uuid, filename, mime_type, byte_size, width, height, state, created_at_utc FROM %i WHERE owner_reviewer_id IN ($placeholders) ORDER BY id ASC",
				array_merge( array( $tables['attachments'] ), $owner_ids )
			),
			ARRAY_A
		);
		foreach ( is_array( $attachment_rows ) ? $attachment_rows : array() as $at ) {
			$data[] = array(
				'group_id'    => 'vifee-attachments',
				'group_label' => __( 'Vifee screenshots and files', 'vifee-visual-feedback' ),
				'item_id'     => 'vifee-attachment-' . $at['uuid'],
				'data'        => array(
					array(
						'name'  => __( 'Filename', 'vifee-visual-feedback' ),
						'value' => (string) $at['filename'],
					),
					array(
						'name'  => __( 'Type', 'vifee-visual-feedback' ),
						'value' => (string) $at['mime_type'],
					),
					array(
						'name'  => __( 'Dimensions', 'vifee-visual-feedback' ),
						'value' => (int) $at['width'] . 'x' . (int) $at['height'],
					),
					array(
						'name'  => __( 'Uploaded at (UTC)', 'vifee-visual-feedback' ),
						'value' => (string) $at['created_at_utc'],
					),
				),
			);
		}

		return array(
			'data' => $data,
			'done' => true,
		);
	}

	/** @return array{items_removed: bool, items_retained: bool, messages: string[], done: bool} */
	public function erase( string $email_address, int $page = 1 ): array { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundAfterLastUsed -- $page is mandated by the wp_privacy_personal_data_erasers callback signature; this eraser always removes every row in one pass (done => true), so it never paginates.
		global $wpdb;
		$rows = $this->find_reviewers_by_email( $email_address );
		if ( array() === $rows ) {
			return array(
				'items_removed'  => false,
				'items_retained' => false,
				'messages'       => array(),
				'done'           => true,
			);
		}
		$tables       = ( new TableRegistry() )->all( $wpdb->prefix );
		$transaction  = new WpdbTransactionManager( $wpdb );
		$owner_ids    = array_map( static fn ( array $row ): int => (int) $row['id'], $rows );
		$storage_keys = array();

		$transaction->run(
			function () use ( $wpdb, $tables, $rows, $owner_ids, &$storage_keys ): void {
				// Screenshot/file rows go first, INSIDE the transaction, so a
				// crash can never leave files queued against rows that were
				// rolled back (or vice versa).
				if ( array() !== $owner_ids ) {
					$placeholders = implode( ', ', array_fill( 0, count( $owner_ids ), '%d' ) );
					// phpcs:ignore WordPress.DB.PreparedSQLPlaceholders.ReplacementsWrongNumber -- runtime-built replacement arrays (one value per %d/%i token) defeat this sniff.
					$file_rows = $wpdb->get_results(
						$wpdb->prepare(
							// phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- $placeholders is a fixed run of %d tokens, not user input.
							"SELECT id, storage_key FROM %i WHERE owner_reviewer_id IN ($placeholders)",
							array_merge( array( $tables['attachments'] ), $owner_ids )
						),
						ARRAY_A
					);
					foreach ( is_array( $file_rows ) ? $file_rows : array() as $file_row ) {
						$storage_keys[] = (string) $file_row['storage_key'];
						$wpdb->delete( $tables['attachments'], array( 'id' => (int) $file_row['id'] ), array( '%d' ) );
					}
				}

				foreach ( $rows as $row ) {
					// Feedback, replies and attachments reference reviewers by a foreign
					// key (author_reviewer_id / owner_reviewer_id), so the row is
					// anonymized in place rather than deleted, keeping existing
					// feedback threads intact without leaking who wrote them.
					$wpdb->update(
						$tables['reviewers'],
						array(
							'display_name'     => __( 'Removed reviewer', 'vifee-visual-feedback' ),
							// Detached from the account: its next activity gets a
							// fresh profile instead of renaming the erased one.
							'wp_user_id'       => null,
							'email_hash'       => null,
							'email_ciphertext' => null,
							'updated_at_utc'   => gmdate( 'Y-m-d H:i:s' ),
						),
						array( 'id' => (int) $row['id'] ),
						array( '%s', '%d', '%s', '%s', '%s' ),
						array( '%d' )
					);
				}

				// The reviewer's own words are personal data too: redact them
				// rather than deleting whole threads, so other participants
				// keep readable context while nothing authored survives.
				if ( array() !== $owner_ids ) {
					$placeholders = implode( ', ', array_fill( 0, count( $owner_ids ), '%d' ) );
					$notice       = self::REMOVED_CONTENT_NOTICE;
					// phpcs:ignore WordPress.DB.PreparedSQLPlaceholders.ReplacementsWrongNumber -- see above.
					$wpdb->query(
						$wpdb->prepare( // phpcs:ignore WordPress.DB.PreparedSQLPlaceholders.ReplacementsWrongNumber -- runtime-built replacement array; one value per %i/%s/%d token.
							// phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- see above.
							"UPDATE %i SET content = %s, metadata_json = '{}' WHERE author_reviewer_id IN ($placeholders)",
							array_merge( array( $tables['feedback'], $notice ), $owner_ids )
						)
					);
					// phpcs:ignore WordPress.DB.PreparedSQLPlaceholders.ReplacementsWrongNumber -- see above.
					$wpdb->query(
						$wpdb->prepare( // phpcs:ignore WordPress.DB.PreparedSQLPlaceholders.ReplacementsWrongNumber -- runtime-built replacement array; one value per %i/%d token.
							// phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- see above.
							"DELETE FROM %i WHERE reviewer_id IN ($placeholders)",
							array_merge( array( $tables['sessions'] ), $owner_ids )
						)
					);
					// phpcs:ignore WordPress.DB.PreparedSQLPlaceholders.ReplacementsWrongNumber -- see above.
					$wpdb->query(
						$wpdb->prepare( // phpcs:ignore WordPress.DB.PreparedSQLPlaceholders.ReplacementsWrongNumber -- runtime-built replacement array; one value per %i/%d token.
							// phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- see above.
							"UPDATE %i SET actor_wp_user_id = NULL WHERE actor_reviewer_id IN ($placeholders)",
							array_merge( array( $tables['activity'] ), $owner_ids )
						)
					);
					// phpcs:ignore WordPress.DB.PreparedSQLPlaceholders.ReplacementsWrongNumber -- see above.
					$wpdb->query(
						$wpdb->prepare( // phpcs:ignore WordPress.DB.PreparedSQLPlaceholders.ReplacementsWrongNumber -- runtime-built replacement array; one value per %i/%s/%d token.
							// phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- see above.
							"UPDATE %i SET content = %s WHERE author_reviewer_id IN ($placeholders)",
							array_merge( array( $tables['replies'], $notice ), $owner_ids )
						)
					);
				}
			}
		);

		// Binary files are deleted only after the transaction committed; any
		// failure lands in the retry queue drained by daily maintenance.
		if ( array() !== $storage_keys ) {
			$queue = new LocalStorageCleanupQueue( $wpdb, new PrivateBinaryStorage( $this->filesystem(), PrivateStoragePath::resolve() ) );
			$queue->enqueue( $storage_keys );
			$queue->flush();
		}

		return array(
			'items_removed'  => true,
			'items_retained' => false,
			'messages'       => array(
				__( 'Screenshots and attached files were deleted.', 'vifee-visual-feedback' ),
				__( 'The reviewer profile was anonymized.', 'vifee-visual-feedback' ),
				__( 'Feedback and reply text written by this reviewer was replaced with a removal notice.', 'vifee-visual-feedback' ),
			),
			'done'           => true,
		);
	}

	/** @return array<int, array{id:int,uuid:string,display_name:string,created_at_utc:string}> */
	private function find_reviewers_by_email( string $email_address ): array {
		$email_address = trim( strtolower( $email_address ) );
		if ( '' === $email_address ) {
			return array();
		}
		global $wpdb;
		$tables = ( new TableRegistry() )->all( $wpdb->prefix );
		// Same durable key LocalReviewerRepository hashes with — never a salt,
		// whose routine rotation would orphan every stored email_hash.
		$hash_key   = PersistentKey::bytes( LocalReviewerRepository::EMAIL_HASH_KEY_OPTION );
		$email_hash = hash_hmac( 'sha256', $email_address, $hash_key );
		$user       = get_user_by( 'email', $email_address );
		// Without an account only the email hash may match; binding a 0
		// fallback would hand every request any profile stored with id 0.
		$rows = $user instanceof \WP_User
			? $wpdb->get_results( $wpdb->prepare( 'SELECT id, uuid, display_name, created_at_utc FROM %i WHERE email_hash = %s OR wp_user_id = %d', $tables['reviewers'], $email_hash, $user->ID ), ARRAY_A )
			: $wpdb->get_results( $wpdb->prepare( 'SELECT id, uuid, display_name, created_at_utc FROM %i WHERE email_hash = %s', $tables['reviewers'], $email_hash ), ARRAY_A );
		return is_array( $rows ) ? $rows : array();
	}

	private function filesystem(): \WP_Filesystem_Base {
		global $wp_filesystem;
		require_once ABSPATH . 'wp-admin/includes/file.php';
		WP_Filesystem();
		if ( ! $wp_filesystem instanceof \WP_Filesystem_Base ) {
			throw new RuntimeException( 'WordPress filesystem is unavailable.' );
		}
		return $wp_filesystem;
	}
}
