<?php
declare(strict_types=1);

namespace Vifee\Infrastructure\Local;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use RuntimeException;
use Vifee\Domain\Actor;
use Vifee\Domain\Attachment;
use Vifee\Domain\Clock;
use Vifee\Domain\NormalizedImage;
use Vifee\Domain\UtcTimestamp;
use Vifee\Domain\Uuid;
use Vifee\Domain\Repository\AttachmentRepository;

final class LocalAttachmentRepository implements AttachmentRepository {
	public function __construct(
		private readonly \wpdb $wpdb,
		private readonly string $attachments_table,
		private readonly string $feedback_table,
		private readonly string $replies_table,
		private readonly LocalIdentityResolver $identities,
		private readonly Clock $clock
	) {}

	public function create_temporary( Actor $owner, Uuid $uuid, string $storage_key, string $filename, NormalizedImage $image ): Attachment {
		$filename = sanitize_file_name( $filename );
		if ( mb_strlen( $filename ) > 255 ) {
			// The column is varchar(255); a short extension survives so the download still opens.
			$extension = (string) strrchr( $filename, '.' );
			$extension = mb_strlen( $extension ) <= 16 ? $extension : '';
			$filename  = mb_substr( $filename, 0, 255 - mb_strlen( $extension ) ) . $extension;
		}
		$inserted = $this->wpdb->insert(
			$this->attachments_table,
			array(
				'uuid'              => $uuid->value(),
				'owner_reviewer_id' => $this->identities->local_id( $owner ),
				'state'             => 'temporary',
				'storage_key'       => $storage_key,
				'filename'          => $filename,
				'mime_type'         => $image->mime_type(),
				'byte_size'         => strlen( $image->bytes() ),
				'width'             => $image->width(),
				'height'            => $image->height(),
				'created_at_utc'    => $this->clock->now()->database_value(),
			),
			array( '%s', '%d', '%s', '%s', '%s', '%s', '%d', '%d', '%d', '%s' )
		);
		if ( false === $inserted ) {
			throw new RuntimeException( 'Attachment record could not be created.' );
		}
		$attachment = $this->find( $uuid );
		if ( null === $attachment ) {
			throw new RuntimeException( 'Created attachment could not be read.' );
		}
		return $attachment;
	}

	public function find( Uuid $uuid ): ?Attachment {
		$wpdb = $this->wpdb;
		$row  = $wpdb->get_row( $wpdb->prepare( 'SELECT a.*, o.uuid AS owner_uuid, o.wp_user_id AS owner_wp_user_id FROM %i a INNER JOIN %i o ON o.id = a.owner_reviewer_id WHERE a.uuid = %s', $this->attachments_table, $this->identities->table(), $uuid->value() ), ARRAY_A );
		return is_array( $row ) ? $this->hydrate( $row ) : null;
	}

	public function count_temporary_for( Actor $owner ): int {
		$wpdb = $this->wpdb;
		return (int) $wpdb->get_var(
			$wpdb->prepare(
				"SELECT COUNT(*) FROM %i WHERE owner_reviewer_id = %d AND state = 'temporary'",
				$this->attachments_table,
				$this->identities->local_id( $owner )
			)
		);
	}

	public function stored_bytes(): int {
		$wpdb = $this->wpdb;
		return (int) $wpdb->get_var( $wpdb->prepare( 'SELECT COALESCE(SUM(byte_size), 0) FROM %i', $this->attachments_table ) );
	}

	public function delete( Uuid $uuid ): void {
		$this->wpdb->delete( $this->attachments_table, array( 'uuid' => $uuid->value() ), array( '%s' ) );
	}

	public function delete_all_for_feedback( Uuid $feedback_uuid ): array {
		$wpdb  = $this->wpdb;
		$uuidv = $feedback_uuid->value();
		$keys  = $wpdb->get_col(
			// phpcs:ignore WordPress.DB.PreparedSQLPlaceholders.ReplacementsWrongNumber -- one value per %i/%s token; runtime-built replacement arrays defeat this sniff.
			$wpdb->prepare(
				'SELECT a.storage_key FROM %i a INNER JOIN %i f ON f.id = a.feedback_id WHERE f.uuid = %s'
				. ' UNION '
				. 'SELECT a.storage_key FROM %i a INNER JOIN %i r ON r.id = a.reply_id INNER JOIN %i f2 ON f2.id = r.feedback_id WHERE f2.uuid = %s',
				array( $this->attachments_table, $this->feedback_table, $uuidv, $this->attachments_table, $this->replies_table, $this->feedback_table, $uuidv )
			)
		);
		$keys = array_values( array_filter( array_map( 'strval', is_array( $keys ) ? $keys : array() ) ) );
		if ( array() === $keys ) {
			return array();
		}
		// Two inner joins start from the feedback's unique uuid; one statement with OR across left joins scanned and locked every attachment.
		$deleted = $wpdb->query(
			$wpdb->prepare(
				'DELETE a FROM %i a INNER JOIN %i f ON f.id = a.feedback_id WHERE f.uuid = %s',
				$this->attachments_table,
				$this->feedback_table,
				$uuidv
			)
		);
		if ( false !== $deleted ) {
			$deleted = $wpdb->query(
				$wpdb->prepare(
					'DELETE a FROM %i a INNER JOIN %i r ON r.id = a.reply_id INNER JOIN %i f ON f.id = r.feedback_id WHERE f.uuid = %s',
					$this->attachments_table,
					$this->replies_table,
					$this->feedback_table,
					$uuidv
				)
			);
		}
		if ( false === $deleted ) {
			throw new RuntimeException( 'Thread attachments could not be deleted.' );
		}
		return $keys;
	}

	public function delete_all_for_reply( Uuid $reply_uuid ): array {
		$wpdb = $this->wpdb;
		$keys = $wpdb->get_col(
			$wpdb->prepare(
				'SELECT a.storage_key FROM %i a INNER JOIN %i r ON r.id = a.reply_id WHERE r.uuid = %s',
				$this->attachments_table,
				$this->replies_table,
				$reply_uuid->value()
			)
		);
		$keys = array_values( array_filter( array_map( 'strval', is_array( $keys ) ? $keys : array() ) ) );
		if ( array() === $keys ) {
			return array();
		}
		$deleted = $wpdb->query(
			$wpdb->prepare(
				'DELETE a FROM %i a INNER JOIN %i r ON r.id = a.reply_id WHERE r.uuid = %s',
				$this->attachments_table,
				$this->replies_table,
				$reply_uuid->value()
			)
		);
		if ( false === $deleted ) {
			throw new RuntimeException( 'Reply attachments could not be deleted.' );
		}
		return $keys;
	}

	public function parent_feedback_uuid( Uuid $attachment_uuid ): ?Uuid {
		$wpdb  = $this->wpdb;
		$value = $wpdb->get_var(
			// phpcs:ignore WordPress.DB.PreparedSQLPlaceholders.ReplacementsWrongNumber -- one value per %i/%s token; runtime-built replacement arrays defeat this sniff.
			$wpdb->prepare(
				'SELECT f.uuid FROM %i a INNER JOIN %i f ON f.id = a.feedback_id WHERE a.uuid = %s'
				. ' UNION '
				. 'SELECT f2.uuid FROM %i a2 INNER JOIN %i r ON r.id = a2.reply_id INNER JOIN %i f2 ON f2.id = r.feedback_id WHERE a2.uuid = %s',
				array( $this->attachments_table, $this->feedback_table, $attachment_uuid->value(), $this->attachments_table, $this->replies_table, $this->feedback_table, $attachment_uuid->value() )
			)
		);
		return is_string( $value ) && '' !== $value ? Uuid::from_string( $value ) : null;
	}

	public function claim_for_feedback( Actor $owner, array $uuids, Uuid $feedback_uuid ): void {
		$this->claim( $owner, $uuids, $this->feedback_table, $feedback_uuid, 'feedback_id' );
	}

	public function claim_for_reply( Actor $owner, array $uuids, Uuid $reply_uuid ): void {
		$this->claim( $owner, $uuids, $this->replies_table, $reply_uuid, 'reply_id' );
	}

	public function list_for_feedback( Uuid $feedback_uuid ): array {
		return $this->list_for_parent( $this->feedback_table, $feedback_uuid, 'feedback_id' );
	}

	public function list_for_reply( Uuid $reply_uuid ): array {
		return $this->list_for_parent( $this->replies_table, $reply_uuid, 'reply_id' );
	}

	public function list_for_many_feedback( array $feedback_uuids ): array {
		return $this->list_for_many_parents( $this->feedback_table, $feedback_uuids, 'feedback_id' );
	}

	public function list_for_many_reply( array $reply_uuids ): array {
		return $this->list_for_many_parents( $this->replies_table, $reply_uuids, 'reply_id' );
	}

	/**
	 * @param Uuid[] $parent_uuids
	 * @return array<string, Attachment[]>
	 */
	private function list_for_many_parents( string $parent_table, array $parent_uuids, string $column ): array {
		$by_uuid = array_fill_keys( array_map( fn ( Uuid $uuid ): string => $uuid->value(), $parent_uuids ), array() );
		if ( array() === $by_uuid ) {
			return $by_uuid;
		}
		$wpdb         = $this->wpdb;
		$placeholders = implode( ', ', array_fill( 0, count( $by_uuid ), '%s' ) );
		$rows         = $wpdb->get_results(
			// phpcs:ignore WordPress.DB.PreparedSQLPlaceholders.ReplacementsWrongNumber -- the replacement array is built dynamically (array_merge + array_keys), one value per %i/%s token above; this sniff cannot count a runtime-sized array.
			$wpdb->prepare(
				"SELECT a.*, p.uuid AS parent_uuid, o.uuid AS owner_uuid, o.wp_user_id AS owner_wp_user_id FROM %i a INNER JOIN %i p ON p.id = a.%i INNER JOIN %i o ON o.id = a.owner_reviewer_id WHERE p.uuid IN ($placeholders) ORDER BY a.id ASC", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- $placeholders is a fixed run of %s tokens, not user input.
				array_merge( array( $this->attachments_table, $parent_table, $column, $this->identities->table() ), array_keys( $by_uuid ) )
			),
			ARRAY_A
		);
		foreach ( is_array( $rows ) ? $rows : array() as $row ) {
			$parent_uuid = (string) $row['parent_uuid'];
			unset( $row['parent_uuid'] );
			$by_uuid[ $parent_uuid ][] = $this->hydrate( $row );
		}
		return $by_uuid;
	}

	private function claim( Actor $owner, array $uuids, string $parent_table, Uuid $parent_uuid, string $column ): void {
		if ( array() === $uuids ) {
			return;
		}
		$wpdb      = $this->wpdb;
		$parent_id = $wpdb->get_var( $wpdb->prepare( 'SELECT id FROM %i WHERE uuid = %s', $parent_table, $parent_uuid->value() ) );
		if ( null === $parent_id ) {
			throw new RuntimeException( 'Attachment parent does not exist.' );
		}
		$owner_id = $this->identities->local_id( $owner );
		foreach ( $uuids as $uuid ) {
			$updated = $wpdb->query(
				$wpdb->prepare(
					"UPDATE %i SET state = 'attached', %i = %d WHERE uuid = %s AND owner_reviewer_id = %d AND state = 'temporary'",
					$this->attachments_table,
					$column,
					(int) $parent_id,
					$uuid->value(),
					$owner_id
				)
			);
			if ( 1 !== $updated ) {
				// Missing, foreign, already attached or listed twice: the request is wrong, not the server.
				throw new \InvalidArgumentException( __( 'An attachment is not available.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
			}
		}
	}

	private function list_for_parent( string $parent_table, Uuid $parent_uuid, string $column ): array {
		$wpdb = $this->wpdb;
		$rows = $wpdb->get_results(
			$wpdb->prepare(
				'SELECT a.*, o.uuid AS owner_uuid, o.wp_user_id AS owner_wp_user_id FROM %i a INNER JOIN %i p ON p.id = a.%i INNER JOIN %i o ON o.id = a.owner_reviewer_id WHERE p.uuid = %s ORDER BY a.id ASC',
				$this->attachments_table,
				$parent_table,
				$column,
				$this->identities->table(),
				$parent_uuid->value()
			),
			ARRAY_A
		);
		return array_map( fn ( array $row ): Attachment => $this->hydrate( $row ), is_array( $rows ) ? $rows : array() );
	}

	private function hydrate( array $row ): Attachment {
		return new Attachment(
			Uuid::from_string( $row['uuid'] ),
			null !== $row['owner_wp_user_id'] ? 'wp:' . (int) $row['owner_wp_user_id'] : 'reviewer:' . $row['owner_uuid'],
			$row['state'],
			$row['storage_key'],
			$row['filename'],
			$row['mime_type'],
			(int) $row['byte_size'],
			(int) $row['width'],
			(int) $row['height'],
			UtcTimestamp::from_string( $row['created_at_utc'] )
		);
	}
}
