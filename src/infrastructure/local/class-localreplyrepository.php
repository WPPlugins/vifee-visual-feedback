<?php
declare(strict_types=1);

namespace Vifee\Infrastructure\Local;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use RuntimeException;
use Vifee\Domain\Actor;
use Vifee\Domain\Clock;
use Vifee\Domain\Reply;
use Vifee\Domain\ReplyDraft;
use Vifee\Domain\UtcTimestamp;
use Vifee\Domain\Uuid;
use Vifee\Domain\UuidGenerator;
use Vifee\Domain\Repository\ReplyRepository;

final class LocalReplyRepository implements ReplyRepository {
	public function __construct(
		private readonly \wpdb $wpdb,
		private readonly string $replies_table,
		private readonly string $feedback_table,
		private readonly string $reviewers_table,
		private readonly LocalIdentityResolver $identities,
		private readonly UuidGenerator $uuids,
		private readonly Clock $clock
	) {}

	public function create( Uuid $feedback_uuid, ReplyDraft $draft, Actor $actor, string $idempotency_hash ): Reply {
		$wpdb        = $this->wpdb;
		$feedback_id = $wpdb->get_var( $wpdb->prepare( 'SELECT id FROM %i WHERE uuid = %s', $this->feedback_table, $feedback_uuid->value() ) );
		if ( null === $feedback_id ) {
			throw new RuntimeException( 'Feedback does not exist.' );
		}
		$uuid      = $this->uuids->generate();
		$author_id = $this->identities->local_id( $actor );
		$now       = $this->clock->now()->database_value();
		$inserted  = $wpdb->insert(
			$this->replies_table,
			array(
				'uuid'               => $uuid->value(),
				'feedback_id'        => (int) $feedback_id,
				'author_reviewer_id' => $author_id,
				'content'            => $draft->content(),
				'idempotency_hash'   => $idempotency_hash,
				'created_at_utc'     => $now,
				'updated_at_utc'     => $now,
			),
			array( '%s', '%d', '%d', '%s', '%s', '%s', '%s' )
		);
		if ( false === $inserted ) {
			throw new RuntimeException( 'Reply could not be created.' );
		}
		$result = $this->find( $uuid );
		if ( null === $result ) {
			throw new RuntimeException( 'Created reply could not be read.' );
		}
		return $result;
	}

	public function find_by_idempotency( Actor $actor, string $idempotency_hash ): ?Reply {
		$wpdb      = $this->wpdb;
		$author_id = $this->identities->local_id( $actor );
		$row       = $wpdb->get_row(
			$wpdb->prepare(
				'SELECT r.*, f.uuid AS feedback_uuid, v.uuid AS reviewer_uuid, v.wp_user_id, v.display_name
				FROM %i r INNER JOIN %i f ON f.id = r.feedback_id
				INNER JOIN %i v ON v.id = r.author_reviewer_id
				WHERE r.author_reviewer_id = %d AND r.idempotency_hash = %s',
				$this->replies_table,
				$this->feedback_table,
				$this->reviewers_table,
				$author_id,
				$idempotency_hash
			),
			ARRAY_A
		);
		return is_array( $row ) ? $this->hydrate( $row ) : null;
	}

	/** Backstop for threads older than ReplyService::MAX_REPLIES: one read never loads more. */
	public const MAX_LISTED = 200;

	public function list_for_feedback( Uuid $feedback_uuid ): array {
		$wpdb = $this->wpdb;
		$rows = $wpdb->get_results(
			$wpdb->prepare(
				'SELECT r.*, f.uuid AS feedback_uuid, v.uuid AS reviewer_uuid, v.wp_user_id, v.display_name
				FROM %i r INNER JOIN %i f ON f.id = r.feedback_id
				INNER JOIN %i v ON v.id = r.author_reviewer_id
				WHERE f.uuid = %s ORDER BY r.created_at_utc ASC, r.id ASC LIMIT %d',
				$this->replies_table,
				$this->feedback_table,
				$this->reviewers_table,
				$feedback_uuid->value(),
				self::MAX_LISTED
			),
			ARRAY_A
		);
		return array_map( fn ( array $row ): Reply => $this->hydrate( $row ), is_array( $rows ) ? $rows : array() );
	}

	public function update_content( Uuid $uuid, string $content ): Reply {
		$now     = $this->clock->now()->database_value();
		$updated = $this->wpdb->update(
			$this->replies_table,
			array(
				'content'        => $content,
				'edited_at_utc'  => $now,
				'updated_at_utc' => $now,
			),
			array( 'uuid' => $uuid->value() ),
			array( '%s', '%s', '%s' ),
			array( '%s' )
		);
		$result  = false === $updated ? null : $this->find( $uuid );
		if ( null === $result ) {
			throw new RuntimeException( 'Reply could not be updated.' );
		}
		return $result;
	}

	public function delete( Uuid $uuid ): void {
		if ( false === $this->wpdb->delete( $this->replies_table, array( 'uuid' => $uuid->value() ), array( '%s' ) ) ) {
			throw new RuntimeException( 'Reply could not be deleted.' );
		}
	}

	public function count_for_many_feedback( array $feedback_uuids ): array {
		$by_uuid = array_fill_keys( array_map( fn ( Uuid $uuid ): string => $uuid->value(), $feedback_uuids ), 0 );
		if ( array() === $by_uuid ) {
			return $by_uuid;
		}
		$wpdb         = $this->wpdb;
		$placeholders = implode( ', ', array_fill( 0, count( $by_uuid ), '%s' ) );
		$rows         = $wpdb->get_results(
			// phpcs:ignore WordPress.DB.PreparedSQLPlaceholders.ReplacementsWrongNumber -- the replacement array is built dynamically (array_merge + array_keys), one value per %i/%s token above; this sniff cannot count a runtime-sized array.
			$wpdb->prepare(
				"SELECT f.uuid AS feedback_uuid, COUNT(*) AS reply_count FROM %i r INNER JOIN %i f ON f.id = r.feedback_id WHERE f.uuid IN ($placeholders) GROUP BY f.uuid", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- $placeholders is a fixed run of %s tokens, not user input.
				array_merge( array( $this->replies_table, $this->feedback_table ), array_keys( $by_uuid ) )
			),
			ARRAY_A
		);
		foreach ( is_array( $rows ) ? $rows : array() as $row ) {
			$by_uuid[ (string) $row['feedback_uuid'] ] = (int) $row['reply_count'];
		}
		return $by_uuid;
	}

	public function delete_all_for_feedback( Uuid $feedback_uuid ): void {
		$wpdb   = $this->wpdb;
		$result = $wpdb->query(
			$wpdb->prepare(
				'DELETE r FROM %i r INNER JOIN %i f ON f.id = r.feedback_id WHERE f.uuid = %s',
				$this->replies_table,
				$this->feedback_table,
				$feedback_uuid->value()
			)
		);
		if ( false === $result ) {
			throw new RuntimeException( 'Thread replies could not be deleted.' );
		}
	}

	public function find( Uuid $uuid ): ?Reply {
		$wpdb = $this->wpdb;
		$row  = $wpdb->get_row(
			$wpdb->prepare(
				'SELECT r.*, f.uuid AS feedback_uuid, v.uuid AS reviewer_uuid, v.wp_user_id, v.display_name
				FROM %i r INNER JOIN %i f ON f.id = r.feedback_id
				INNER JOIN %i v ON v.id = r.author_reviewer_id
				WHERE r.uuid = %s',
				$this->replies_table,
				$this->feedback_table,
				$this->reviewers_table,
				$uuid->value()
			),
			ARRAY_A
		);
		return is_array( $row ) ? $this->hydrate( $row ) : null;
	}

	private function hydrate( array $row ): Reply {
		$identity = null !== $row['wp_user_id'] ? 'wp:' . (int) $row['wp_user_id'] : 'reviewer:' . $row['reviewer_uuid'];
		return new Reply(
			Uuid::from_string( $row['uuid'] ),
			Uuid::from_string( $row['feedback_uuid'] ),
			$row['content'],
			$identity,
			$row['display_name'],
			UtcTimestamp::from_string( $row['created_at_utc'] ),
			UtcTimestamp::from_string( $row['updated_at_utc'] ),
			empty( $row['edited_at_utc'] ) ? null : UtcTimestamp::from_string( $row['edited_at_utc'] )
		);
	}
}
