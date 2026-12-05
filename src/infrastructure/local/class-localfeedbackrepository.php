<?php
declare(strict_types=1);

namespace Vifee\Infrastructure\Local;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use RuntimeException;
use Vifee\Domain\Actor;
use Vifee\Domain\Clock;
use Vifee\Domain\CommentAnchor;
use Vifee\Domain\Feedback;
use Vifee\Domain\FeedbackChanges;
use Vifee\Domain\FeedbackDraft;
use Vifee\Domain\FeedbackQuery;
use Vifee\Domain\PageIdentity;
use Vifee\Domain\UtcTimestamp;
use Vifee\Domain\Uuid;
use Vifee\Domain\UuidGenerator;
use Vifee\Domain\Repository\MutableFeedbackRepository;

final class LocalFeedbackRepository implements MutableFeedbackRepository {
	/** The widget list is not paginated; without a page filter it would otherwise load every row of the site. */
	public const MAX_RESULTS = 500;

	public function __construct(
		private readonly \wpdb $wpdb,
		private readonly string $table,
		private readonly LocalIdentityResolver $identities,
		private readonly UuidGenerator $uuids,
		private readonly Clock $clock
	) {}

	public function create( FeedbackDraft $draft, Actor $actor, string $idempotency_hash ): Feedback {
		$uuid      = $this->uuids->generate();
		$author_id = $this->identities->local_id( $actor );
		$now       = $this->clock->now()->database_value();
		$inserted  = $this->wpdb->insert(
			$this->table,
			array(
				'uuid'               => $uuid->value(),
				'page_key'           => $draft->page()->key(),
				'canonical_url'      => $draft->page()->canonical_url(),
				'anchor_json'        => $this->encode( $draft->anchor()->to_array() ),
				'content'            => $draft->content(),
				'status'             => $draft->status(),
				'priority'           => $draft->priority(),
				'issue_type'         => $draft->issue_type(),
				'author_reviewer_id' => $author_id,
				'metadata_json'      => $this->encode( $draft->metadata() ),
				'record_version'     => 1,
				'idempotency_hash'   => $idempotency_hash,
				'created_at_utc'     => $now,
				'updated_at_utc'     => $now,
			),
			array( '%s', '%s', '%s', '%s', '%s', '%s', '%s', '%s', '%d', '%s', '%d', '%s', '%s', '%s' )
		);
		if ( false === $inserted ) {
			throw new RuntimeException( 'Feedback could not be created.' ); }
		$result = $this->find( $uuid );
		if ( null === $result ) {
			throw new RuntimeException( 'Created feedback could not be read.' ); }
		return $result;
	}

	public function find( Uuid $uuid ): ?Feedback {
		$wpdb = $this->wpdb;
		$row  = $wpdb->get_row(
			$wpdb->prepare(
				'SELECT f.*, v.uuid AS author_uuid, v.wp_user_id AS author_wp_user_id, v.display_name AS author_display_name
				FROM %i f INNER JOIN %i v ON v.id = f.author_reviewer_id
				WHERE f.uuid = %s',
				$this->table,
				$this->identities->table(),
				$uuid->value()
			),
			ARRAY_A
		);
		return is_array( $row ) ? $this->hydrate( $row ) : null;
	}

	public function find_by_idempotency( Actor $actor, string $idempotency_hash ): ?Feedback {
		$wpdb      = $this->wpdb;
		$author_id = $this->identities->local_id( $actor );
		$row       = $wpdb->get_row(
			$wpdb->prepare(
				'SELECT f.*, v.uuid AS author_uuid, v.wp_user_id AS author_wp_user_id, v.display_name AS author_display_name
				FROM %i f INNER JOIN %i v ON v.id = f.author_reviewer_id
				WHERE f.author_reviewer_id = %d AND f.idempotency_hash = %s',
				$this->table,
				$this->identities->table(),
				$author_id,
				$idempotency_hash
			),
			ARRAY_A
		);
		return is_array( $row ) ? $this->hydrate( $row ) : null;
	}

	public function search( FeedbackQuery $query ): array {
		$wpdb     = $this->wpdb;
		$page_key = $query->page_key() ?? '';
		$sort     = $query->sort();
		$where    = array( '1 = 1' );
		$params   = array();

		if ( '' !== $page_key ) {
			// BINARY: the column collation ignores case, the guest guards do not.
			// The plain comparison is what can use KEY page_key.
			$where[] = 'f.page_key = %s AND BINARY f.page_key = %s';
			array_push( $params, $page_key, $page_key );
		}
		if ( null !== $query->excluded_status() ) {
			$where[]  = 'f.status <> %s';
			$params[] = $query->excluded_status();
		}
		foreach ( array(
			array( 'status', $query->statuses() ),
			array( 'priority', $query->priorities() ),
			array( 'issue_type', $query->issue_types() ),
		) as list( $column, $values ) ) {
			$values = array_values( array_filter( array_map( 'strval', $values ), static fn ( string $v ): bool => '' !== $v ) );
			if ( array() === $values ) {
				continue;
			}
			// Values are workflow enums validated upstream, so an IN() of %s
			// placeholders is safe AND sargable — FIND_IN_SET(column, …) would
			// force a full table scan on every list request.
			$placeholders = implode( ', ', array_fill( 0, count( $values ), '%s' ) );
			$where[]      = "f.$column IN ($placeholders)";
			$params       = array_merge( $params, $values );
		}

		$source = $query->uuid_source();
		if ( null !== $source ) {
			$conditions = 's.%i = f.uuid';
			array_push( $params, $source['table'], $source['column'] );
			foreach ( $source['where'] as $column => $value ) {
				$conditions .= ' AND s.%i = %s';
				array_push( $params, $column, $value );
			}
			$where[] = ( 'not_in' === $source['op'] ? 'NOT EXISTS' : 'EXISTS' ) . ' (SELECT 1 FROM %i s WHERE ' . $conditions . ')';
		}

		// Literal ORDER BY per allowed sort value, qualified with f. because the
		// joined table has a created_at_utc column too and MySQL rejects it as ambiguous.
		$order_by = match ( $sort ) {
			'oldest'        => 'f.created_at_utc ASC, f.id ASC',
			'priority_high' => "FIELD(f.priority, 'urgent', 'high', 'normal', 'low'), f.created_at_utc DESC, f.id DESC",
			'priority_low'  => "FIELD(f.priority, 'low', 'normal', 'high', 'urgent'), f.created_at_utc DESC, f.id DESC",
			default         => 'f.created_at_utc DESC, f.id DESC',
		};

		// phpcs:ignore PluginCheck.Security.DirectDB.UnescapedDBParameter -- $where is enum-whitelist IN() fragments (see above), bound below via $wpdb->prepare(); never raw input.
		$rows = $wpdb->get_results(
			// phpcs:ignore WordPress.DB.PreparedSQLPlaceholders.ReplacementsWrongNumber -- replacement array is built dynamically above; one value per token.
			$wpdb->prepare(
				sprintf(
					'SELECT f.*, v.uuid AS author_uuid, v.wp_user_id AS author_wp_user_id, v.display_name AS author_display_name
					FROM %%i f INNER JOIN %%i v ON v.id = f.author_reviewer_id
					WHERE %s ORDER BY %s LIMIT %%d',
					implode( ' AND ', $where ), // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.PreparedSQL.NotPrepared -- enum-whitelist IN() fragments built above, never user input.
					$order_by // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.PreparedSQL.NotPrepared -- literal whitelist, never user input.
				),
				array_merge( array( $this->table, $this->identities->table() ), $params, array( self::MAX_RESULTS ) )
			),
			ARRAY_A
		);
		return array_map( fn ( array $row ): Feedback => $this->hydrate( $row ), is_array( $rows ) ? $rows : array() );
	}

	public function update( Uuid $uuid, int $expected_version, FeedbackChanges $changes ): ?Feedback {
		$wpdb       = $this->wpdb;
		$content    = $changes->content();
		$status     = $changes->status();
		$priority   = $changes->priority();
		$issue_type = $changes->issue_type();
		// Assignment: a requested value wins, otherwise an explicit clear flag
		// nulls the column; with neither present the SQL keeps what is stored.
		$assignee    = $changes->assignee_wp_user_id();
		$due_date    = $changes->due_date_utc();
		$drop_assign = null === $assignee && $changes->clears_assignee();
		$drop_due    = null === $due_date && $changes->clears_due_date();
		$changed     = $wpdb->query(
			$wpdb->prepare(
				'UPDATE %i SET
					record_version = record_version + 1,
					updated_at_utc = %s,
					content = CASE WHEN %d = 1 THEN %s ELSE content END,
					status = CASE WHEN %d = 1 THEN %s ELSE status END,
					priority = CASE WHEN %d = 1 THEN %s ELSE priority END,
					issue_type = CASE WHEN %d = 1 THEN %s ELSE issue_type END,
					assignee_wp_user_id = CASE WHEN %d = 1 THEN %d WHEN %d = 1 THEN NULL ELSE assignee_wp_user_id END,
					due_date_utc = CASE WHEN %d = 1 THEN %s WHEN %d = 1 THEN NULL ELSE due_date_utc END
				WHERE uuid = %s AND record_version = %d',
				$this->table,
				$this->clock->now()->database_value(),
				null !== $content ? 1 : 0,
				$content ?? '',
				null !== $status ? 1 : 0,
				$status ?? '',
				null !== $priority ? 1 : 0,
				$priority ?? '',
				null !== $issue_type ? 1 : 0,
				$issue_type ?? '',
				null !== $assignee ? 1 : 0,
				$assignee ?? 0,
				$drop_assign ? 1 : 0,
				null !== $due_date ? 1 : 0,
				$due_date ?? '',
				$drop_due ? 1 : 0,
				$uuid->value(),
				$expected_version
			)
		);
		return 1 === $changed ? $this->find( $uuid ) : null;
	}

	public function delete( Uuid $uuid ): void {
		$result = $this->wpdb->delete( $this->table, array( 'uuid' => $uuid->value() ), array( '%s' ) );
		if ( false === $result ) {
			throw new RuntimeException( 'Feedback could not be deleted.' );
		}
	}

	public function reassign_issue_type( string $from, string $to ): int {
		$wpdb     = $this->wpdb;
		$affected = $wpdb->query(
			$wpdb->prepare(
				'UPDATE %i SET issue_type = %s, record_version = record_version + 1, updated_at_utc = %s WHERE issue_type = %s',
				$this->table,
				$to,
				gmdate( 'Y-m-d H:i:s' ),
				$from
			)
		);
		return is_int( $affected ) ? $affected : 0;
	}

	public function reassign_status( string $from, string $to ): int {
		$wpdb     = $this->wpdb;
		$affected = $wpdb->query(
			$wpdb->prepare(
				'UPDATE %i SET status = %s, record_version = record_version + 1, updated_at_utc = %s WHERE status = %s',
				$this->table,
				$to,
				gmdate( 'Y-m-d H:i:s' ),
				$from
			)
		);
		return is_int( $affected ) ? $affected : 0;
	}

	public function lock_status_for_update( Uuid $uuid ): ?string {
		$wpdb   = $this->wpdb;
		$status = $wpdb->get_var( $wpdb->prepare( 'SELECT status FROM %i WHERE uuid = %s FOR UPDATE', $this->table, $uuid->value() ) );
		return null === $status ? null : (string) $status;
	}

	private function hydrate( array $row ): Feedback {
		// Author identity and display name come from the JOIN above instead of
		// two extra per-row queries to LocalIdentityResolver.
		$author_identity = null !== $row['author_wp_user_id'] ? 'wp:' . (int) $row['author_wp_user_id'] : 'reviewer:' . $row['author_uuid'];
		return new Feedback(
			Uuid::from_string( $row['uuid'] ),
			PageIdentity::from_url( $row['canonical_url'] ),
			CommentAnchor::from_array( $this->decode( $row['anchor_json'] ) ),
			$row['content'],
			$row['status'],
			$row['priority'],
			$row['issue_type'],
			$author_identity,
			$this->decode( $row['metadata_json'] ),
			(int) $row['record_version'],
			UtcTimestamp::from_string( $row['created_at_utc'] ),
			UtcTimestamp::from_string( $row['updated_at_utc'] ),
			(string) $row['author_display_name'],
			null === $row['assignee_wp_user_id'] ? null : (int) $row['assignee_wp_user_id'],
			null === $row['due_date_utc'] ? null : (string) $row['due_date_utc'],
			(int) $row['id']
		);
	}

	private function encode( array $value ): string {
		$encoded = wp_json_encode( $value, JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE );
		if ( false === $encoded ) {
			throw new RuntimeException( 'Feedback data could not be encoded.' );
		}
		return $encoded;
	}
	private function decode( string $value ): array {
		$decoded = json_decode( $value, true, 32, JSON_THROW_ON_ERROR );
		return is_array( $decoded ) ? $decoded : array(); }
}
