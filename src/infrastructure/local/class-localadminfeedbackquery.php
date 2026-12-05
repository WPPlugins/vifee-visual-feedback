<?php
/**
 * Local manager feedback read model.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Infrastructure\Local;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\Repository\AdminFeedbackQueryRepository;
use Vifee\Domain\Repository\WorkflowRepository;
use Vifee\Domain\UtcTimestamp;
use DateTimeImmutable;
use DateTimeZone;

final class LocalAdminFeedbackQuery implements AdminFeedbackQueryRepository {
	/** @var list<string>|null */
	private ?array $statuses = null;

	/** @var list<string>|null */
	private ?array $priorities = null;

	private ?string $default_status = null;

	private ?string $default_priority = null;

	public function __construct(
		private readonly \wpdb $wpdb,
		private readonly string $feedback_table,
		private readonly string $reviewers_table,
		private readonly string $replies_table,
		private readonly string $attachments_table,
		private readonly ?WorkflowRepository $workflow = null
	) {}

	/**
	 * Status/priority/issue-type whitelists come from the injected workflow
	 * when one is provided, so a PRO custom workflow widens filters, counters
	 * and exports together instead of being silently dropped here.
	 *
	 * @return list<string>
	 */
	private function workflow_values( callable $keys_method, array $fallback ): array {
		if ( null !== $this->workflow ) {
			$keys = array_values( array_map( 'strval', $keys_method( $this->workflow ) ) );
			// An empty whitelist would render as `IN ()`, which MySQL rejects as
			// a syntax error and which would take down the whole admin list. The
			// workflow repository is filterable (`vifee_workflow_repository`), so
			// a third-party implementation returning nothing must degrade to the
			// built-in keys rather than break the query.
			if ( array() !== $keys ) {
				return $keys;
			}
		}
		return $fallback;
	}

	/** @return list<string> */
	private function allowed_statuses(): array {
		return $this->statuses ??= $this->workflow_values( static fn ( WorkflowRepository $w ): array => $w->status_keys(), WorkflowRepository::FIXED_STATUS_KEYS );
	}

	/** @return list<string> */
	private function allowed_priorities(): array {
		return $this->priorities ??= $this->workflow_values( static fn ( WorkflowRepository $w ): array => $w->priority_keys(), WorkflowRepository::FIXED_PRIORITY_KEYS );
	}

	private function default_status(): string {
		return $this->default_status ??= null === $this->workflow ? 'open' : $this->workflow->default_status()->key();
	}

	private function default_priority(): string {
		return $this->default_priority ??= null === $this->workflow || array() === $this->workflow->priority_keys() ? 'normal' : $this->workflow->default_priority()->key();
	}

	/**
	 * The predicate for a status or priority selection and the values binding
	 * it. No selection means no predicate: an IN over the workflow's keys hides
	 * rows whose key left the workflow, as custom statuses do when an add-on's
	 * licence lapses. Those rows show under the default, so selecting it finds them.
	 *
	 * @param list<string> $allowed
	 * @return array{0:string,1:list<string>}
	 */
	private static function enum_filter( string $column, array $selected, array $allowed, string $default_key ): array {
		$values = array_values( array_intersect( array_unique( array_map( 'strval', $selected ) ), $allowed ) );
		if ( array() === $values ) {
			return array( '', array() );
		}
		$in = "$column IN (" . implode( ', ', array_fill( 0, count( $values ), '%s' ) ) . ')';
		if ( ! in_array( $default_key, $values, true ) ) {
			return array( " AND $in", $values );
		}
		return array(
			" AND ($in OR $column NOT IN (" . implode( ', ', array_fill( 0, count( $allowed ), '%s' ) ) . '))',
			array_merge( $values, $allowed ),
		);
	}

	/** @return array{0:string,1:list<string>} */
	private function status_filter( array $filters ): array {
		return self::enum_filter( 'f.status', (array) ( $filters['status'] ?? array() ), $this->allowed_statuses(), $this->default_status() );
	}

	/** @return array{0:string,1:list<string>} */
	private function priority_filter( array $filters ): array {
		return self::enum_filter( 'f.priority', (array) ( $filters['priority'] ?? array() ), $this->allowed_priorities(), $this->default_priority() );
	}

	/**
	 * Shared WHERE fragment for search()'s count/row queries and
	 * status_counts() — every predicate except status, which status_counts()
	 * must omit so a row can be counted against every tab regardless of
	 * which one it belongs to.
	 *
	 * An empty search term drops the LIKE group rather than binding '%%',
	 * which MySQL cannot fold away and which forced a scan on every listing.
	 *
	 * phpcs:disable WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.PreparedSQL.NotPrepared -- enum_filter() yields fixed runs of %s tokens, never user input.
	 */
	private function where_sql( array $filters, bool $with_status ): string {
		$sql = self::has_search( $filters ) ? '(f.content LIKE %s OR f.canonical_url LIKE %s OR r.display_name LIKE %s)' : '1 = 1';
		if ( $with_status ) {
			$sql .= $this->status_filter( $filters )[0];
		}
		$sql .= $this->priority_filter( $filters )[0];
		$sql .= ' AND (%s = \'\' OR FIND_IN_SET(f.issue_type, %s) > 0)
			AND (%s = \'\' OR r.uuid = %s)
			AND (%d = 0 OR f.assignee_wp_user_id = %d)
			AND (%s = \'\' OR f.created_at_utc >= %s)
			AND (%s = \'\' OR f.created_at_utc <= %s)
			AND (%s = \'\' OR f.due_date_utc >= %s)
			AND (%s = \'\' OR f.due_date_utc <= %s)';
		$sql .= self::uuid_source_predicate( self::uuid_source( $filters ) );
		return $sql;
	}
	// phpcs:enable WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.PreparedSQL.NotPrepared

	/**
	 * Builds the optional "this row's uuid is (not) listed in another table"
	 * predicate — the generic mechanism an add-on uses to narrow the board by
	 * a set it owns, without shipping that set through HTTP. Null means the
	 * caller supplied no source at all and no predicate is emitted.
	 *
	 * EXISTS rather than `IN (SELECT ...)`: the negative form of IN silently
	 * matches nothing as soon as the subquery yields one NULL.
	 *
	 * @param array{op:string,table:string,column:string,where:array<string,scalar>}|null $source
	 */
	private static function uuid_source_predicate( ?array $source ): string {
		if ( null === $source ) {
			return '';
		}
		$conditions = 's.%i = f.uuid';
		foreach ( array_keys( $source['where'] ) as $column ) {
			unset( $column );
			$conditions .= ' AND s.%i = %s';
		}
		return ' AND ' . ( 'not_in' === $source['op'] ? 'NOT EXISTS' : 'EXISTS' )
			. ' (SELECT 1 FROM %i s WHERE ' . $conditions . ')';
	}

	/**
	 * Normalises the caller's uuid source, or null when there is none. The
	 * descriptor never comes from HTTP — it is contributed server-side through
	 * `vifee_admin_feedback_filters` — but identifiers still go through %i and
	 * only equality conditions on scalars are accepted.
	 *
	 * @param array<string, mixed> $filters
	 * @return array{op:string,table:string,column:string,where:array<string,scalar>}|null
	 */
	private static function uuid_source( array $filters ): ?array {
		$source = $filters['uuidSource'] ?? null;
		if ( ! is_array( $source ) || ! is_string( $source['table'] ?? null ) || ! is_string( $source['column'] ?? null ) ) {
			return null;
		}
		if ( '' === $source['table'] || '' === $source['column'] ) {
			return null;
		}
		$where = array();
		foreach ( is_array( $source['where'] ?? null ) ? $source['where'] : array() as $column => $value ) {
			if ( is_string( $column ) && '' !== $column && is_scalar( $value ) ) {
				$where[ $column ] = $value;
			}
		}
		return array(
			'op'     => 'not_in' === ( $source['op'] ?? '' ) ? 'not_in' : 'in',
			'table'  => $source['table'],
			'column' => $source['column'],
			'where'  => $where,
		);
	}

	/**
	 * The values binding uuid_source_predicate()'s placeholders, in order.
	 *
	 * @param array{op:string,table:string,column:string,where:array<string,scalar>}|null $source
	 * @return list<mixed>
	 */
	private static function uuid_source_args( ?array $source ): array {
		if ( null === $source ) {
			return array();
		}
		$args = array( $source['table'], $source['column'] );
		foreach ( $source['where'] as $column => $value ) {
			$args[] = $column;
			$args[] = $value;
		}
		return $args;
	}

	/** Characters of content a board card gets; the detail view loads the full text. */
	public const EXCERPT_LENGTH = 300;

	/**
	 * `excerpt => true` (the board): content is cut to EXCERPT_LENGTH and
	 * console errors are left out, so 500 cards stay a small response however
	 * long guests write. Export and add-ons get full rows without it.
	 */
	public function search( array $filters ): array {
		$wpdb     = $this->wpdb;
		$excerpt  = ! empty( $filters['excerpt'] );
		$columns  = $excerpt
			? 'f.id, f.uuid, f.canonical_url, f.page_key, f.anchor_json, SUBSTRING(f.content, 1, ' . ( self::EXCERPT_LENGTH + 1 ) . ') AS content, f.status, f.priority, f.issue_type, f.assignee_wp_user_id, f.due_date_utc, f.metadata_json, f.record_version, f.created_at_utc, f.updated_at_utc'
			: 'f.*';
		$page     = max( 1, (int) ( $filters['page'] ?? 1 ) );
		$per_page = min( 500, max( 1, (int) ( $filters['per_page'] ?? 20 ) ) );
		$args     = $this->query_args( $filters );
		// The values arrive through query_args()'s spread below.
		$where = $this->where_sql( $filters, true );
		// phpcs:ignore PluginCheck.Security.DirectDB.UnescapedDBParameter -- $where is where_sql()'s placeholder skeleton, bound below via $wpdb->prepare(...$args); never raw input.
		// `uncounted => true` (the export, which reads batch after batch): `total` is then only this page's size.
		$count = ! empty( $filters['uncounted'] ) ? null : (int) $wpdb->get_var(
			// phpcs:ignore WordPress.DB.PreparedSQLPlaceholders.ReplacementsWrongNumber -- placeholders are spread from $args via ...$args, which this sniff cannot count; query_args() always returns one value per %-token above.
			$wpdb->prepare(
				'SELECT COUNT(*) FROM %i f JOIN %i r ON r.id = f.author_reviewer_id WHERE ' . $where, // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.PreparedSQL.NotPrepared -- $where is built by where_sql() from fixed literals/placeholders, never user input.
				...$args
			)
		);
		$order_by = $this->order_by_clause( (string) ( $filters['sort'] ?? 'newest' ) );
		$row_args = array_merge( $args, array( $per_page, ( $page - 1 ) * $per_page ) );
		// The ORDER BY clause is concatenated because it is a literal chosen by
		// order_by_clause() from a closed whitelist; every value that can come
		// from a caller still goes through a placeholder. The suppression has to
		// sit on this PHP line: inside the SQL string it would reach MySQL as a comment.
		// phpcs:disable WordPress.DB.PreparedSQL.NotPrepared -- MySQL accepts no placeholder in ORDER BY; $order_by is a whitelist literal.
		// phpcs:ignore PluginCheck.Security.DirectDB.UnescapedDBParameter -- same $where as above, bound below via $wpdb->prepare(...$row_args).
		$rows = $wpdb->get_results(
			// phpcs:ignore WordPress.DB.PreparedSQLPlaceholders.ReplacementsWrongNumber -- placeholders are spread from $row_args via ...$row_args, which this sniff cannot count; $row_args always has one value per %-token above plus LIMIT/OFFSET.
			$wpdb->prepare(
				'SELECT ' . $columns . ', r.uuid AS author_uuid, r.display_name AS author_name FROM %i f JOIN %i r ON r.id = f.author_reviewer_id
				WHERE ' . $where . '
				ORDER BY ' . $order_by . '
				LIMIT %d OFFSET %d',
				...$row_args
			),
			ARRAY_A
		);
		// phpcs:enable WordPress.DB.PreparedSQL.NotPrepared
		$safe_rows         = is_array( $rows ) ? $rows : array();
		$count           ??= count( $safe_rows );
		$feedback_ids      = array_map( static fn ( array $row ): int => (int) $row['id'], $safe_rows );
		$reply_counts      = $this->counts_by_feedback_id( $this->replies_table, $feedback_ids );
		$attachment_counts = $this->counts_by_feedback_id( $this->attachments_table, $feedback_ids );

		return array(
			'items'      => array_map(
				fn ( array $row ): array => $this->present_row( $row, $reply_counts, $attachment_counts, $excerpt, ! empty( $filters['stored_keys'] ) ),
				$safe_rows
			),
			'total'      => $count,
			'page'       => $page,
			'perPage'    => $per_page,
			'totalPages' => max( 1, (int) ceil( $count / $per_page ) ),
			'truncated'  => $count > count( $safe_rows ),
		);
	}

	/**
	 * @param array<string, mixed> $filters Sanitized query filters (status is ignored).
	 * @return array<string, int>
	 */
	public function status_counts( array $filters ): array {
		$wpdb  = $this->wpdb;
		$where = $this->where_sql( $filters, false );
		$args  = $this->query_args( $filters, false );

		// phpcs:disable WordPress.DB.PreparedSQL.NotPrepared -- $where is built by where_sql() from fixed literals/placeholders, never user input.
		// phpcs:ignore PluginCheck.Security.DirectDB.UnescapedDBParameter -- $where is where_sql()'s placeholder skeleton, bound below via $wpdb->prepare(...$args); never raw input.
		$rows = $wpdb->get_results(
			// phpcs:ignore WordPress.DB.PreparedSQLPlaceholders.ReplacementsWrongNumber -- placeholders are spread from $args via ...$args, which this sniff cannot count; $args always has one value per %-token above.
			$wpdb->prepare(
				'SELECT f.status AS status, COUNT(*) AS total FROM %i f JOIN %i r ON r.id = f.author_reviewer_id
				WHERE ' . $where . '
				GROUP BY f.status',
				...$args
			),
			ARRAY_A
		);
		// phpcs:enable WordPress.DB.PreparedSQL.NotPrepared

		$counts = array_fill_keys( $this->allowed_statuses(), 0 );
		foreach ( is_array( $rows ) ? $rows : array() as $row ) {
			$status            = isset( $counts[ (string) $row['status'] ] ) ? (string) $row['status'] : $this->default_status();
			$counts[ $status ] = ( $counts[ $status ] ?? 0 ) + (int) $row['total'];
		}
		return $counts;
	}

	/**
	 * Maps a caller-supplied sort key to a literal ORDER BY clause from a fixed
	 * whitelist. The value is never concatenated from user input, so this is
	 * safe to embed directly in the query string.
	 */
	private function order_by_clause( string $sort ): string {
		return match ( $sort ) {
			'oldest' => 'f.created_at_utc ASC, f.id ASC',
			'priority_high' => "FIELD(f.priority, 'urgent', 'high', 'normal', 'low') ASC, f.created_at_utc DESC, f.id DESC",
			'priority_low' => "FIELD(f.priority, 'low', 'normal', 'high', 'urgent') ASC, f.created_at_utc DESC, f.id DESC",
			default => 'f.created_at_utc DESC, f.id DESC',
		};
	}

	private static function has_search( array $filters ): bool {
		return '' !== trim( (string) ( $filters['q'] ?? '' ) );
	}

	/**
	 * The value list matching where_sql( $with_status )'s placeholders, in
	 * order. status_counts() passes false so the status predicate and its values
	 * drop out together. A placeholder/value mismatch makes wpdb::prepare()
	 * return an empty string rather than fail loudly.
	 *
	 * @return list<mixed>
	 */
	private function query_args( array $filters, bool $with_status = true ): array {
		$search      = '%' . $this->wpdb->esc_like( trim( (string) ( $filters['q'] ?? '' ) ) ) . '%';
		$statuses    = $with_status ? $this->status_filter( $filters )[1] : array();
		$priorities  = $this->priority_filter( $filters )[1];
		$issue_types = $this->issue_type_csv( (array) ( $filters['issueType'] ?? array() ) );
		$author      = (string) ( $filters['author'] ?? '' );
		$assignee    = (int) ( $filters['assignee'] ?? 0 );
		$from        = (string) ( $filters['from'] ?? '' );
		$to          = (string) ( $filters['to'] ?? '' );
		$due_from    = (string) ( $filters['dueFrom'] ?? '' );
		$due_to      = (string) ( $filters['dueTo'] ?? '' );

		return array_merge(
			array( $this->feedback_table, $this->reviewers_table ),
			self::has_search( $filters ) ? array( $search, $search, $search ) : array(),
			$statuses,
			$priorities,
			array( $issue_types, $issue_types ),
			array(
				$author,
				$author,
				$assignee,
				$assignee,
				$from,
				'' !== $from ? $this->boundary( $from, false ) : '',
				$to,
				'' !== $to ? $this->boundary( $to, true ) : '',
				$due_from,
				'' !== $due_from ? $this->boundary( $due_from, false ) : '',
				$due_to,
				'' !== $due_to ? $this->boundary( $due_to, true ) : '',
			),
			self::uuid_source_args( self::uuid_source( $filters ) )
		);
	}

	/**
	 * Normalises a caller-supplied date filter into a comparable UTC datetime
	 * for the created_at_utc/due_date_utc range predicates. Fully qualified
	 * 'Y-m-d H:i:s' values (already converted site-tz→UTC by the delivery
	 * layer) pass through untouched; bare 'Y-m-d' values are interpreted in
	 * the SITE timezone — "from 2026-08-22" means local midnight, not UTC's,
	 * and end-of-day filters get the full local day. Unparseable input
	 * degrades to '' so the paired `%s = ''` predicate skips the clause
	 * instead of matching nothing.
	 */
	private function boundary( string $value, bool $end_of_day ): string {
		if ( ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $value ) ) {
			return $value;
		}
		$boundary = DateTimeImmutable::createFromFormat(
			'!Y-m-d H:i:s',
			$value . ( $end_of_day ? ' 23:59:59' : ' 00:00:00' ),
			wp_timezone()
		);
		return false === $boundary
			? ''
			: $boundary->setTimezone( new DateTimeZone( 'UTC' ) )->format( 'Y-m-d H:i:s' );
	}

	/**
	 * Builds the FIND_IN_SET() haystack for the issue-type filter. Unlike
	 * status/priority, issue type is optional (an empty-string "no type" is a
	 * legal value outside the fixed enum), so an empty selection has to mean
	 * "match every row, including untyped ones".
	 */
	private function issue_type_csv( array $selected ): string {
		$allowed = $this->workflow_values( static fn ( WorkflowRepository $w ): array => $w->issue_type_keys(), WorkflowRepository::FIXED_ISSUE_TYPE_KEYS );
		return implode( ',', array_values( array_intersect( array_unique( $selected ), $allowed ) ) );
	}


	/**
	 * Batched (one query per table, not one per row) so a 20-item page never
	 * costs more than three extra queries regardless of list size.
	 *
	 * @param list<int> $feedback_ids
	 * @return array<int, int> Count keyed by feedback id.
	 */
	private function counts_by_feedback_id( string $table, array $feedback_ids ): array {
		if ( array() === $feedback_ids ) {
			return array();
		}
		$wpdb         = $this->wpdb;
		$placeholders = implode( ', ', array_fill( 0, count( $feedback_ids ), '%d' ) );
		$rows         = $wpdb->get_results(
			$wpdb->prepare(
				"SELECT feedback_id, COUNT(*) AS total FROM %i WHERE feedback_id IN ($placeholders) GROUP BY feedback_id", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.PreparedSQL.NotPrepared -- $placeholders is a fixed run of %d tokens, not user input.
				array_merge( array( $table ), $feedback_ids )
			),
			ARRAY_A
		);
		$counts       = array();
		foreach ( is_array( $rows ) ? $rows : array() as $row ) {
			$counts[ (int) $row['feedback_id'] ] = (int) $row['total'];
		}
		return $counts;
	}

	/**
	 * @param array<string, mixed> $row               Database row.
	 * @param array<int, int>      $reply_counts       Reply count keyed by feedback id.
	 * @param array<int, int>      $attachment_counts  Attachment count keyed by feedback id.
	 */
	private function present_row( array $row, array $reply_counts = array(), array $attachment_counts = array(), bool $excerpt = false, bool $stored_keys = false ): array {
		$metadata = json_decode( (string) $row['metadata_json'], true );
		$anchor   = json_decode( (string) $row['anchor_json'], true );
		$id       = (int) $row['id'];
		// Emitted with an explicit UTC offset (DATE_RFC3339), never through
		// mysql_to_rfc3339(): the core helper drops the offset, which makes
		// `new Date()` in the admin app parse the value as site-local time
		// and skew overdue math. Key is `dueDateUtc` so consumers cannot
		// mistake it for a local-time field.
		$due_date_utc = empty( $row['due_date_utc'] )
			? null
			: \DateTimeImmutable::createFromFormat( 'Y-m-d H:i:s', (string) $row['due_date_utc'], new \DateTimeZone( 'UTC' ) );
		// The calendar day the manager originally picked, re-derived in SITE
		// time (never the browser's): FeedbackAssignmentInput stores a due date
		// as 23:59:59 site-time converted to UTC, so slicing the UTC string back
		// to 10 chars can land on the wrong day whenever the site timezone
		// differs from UTC. The admin panel never needs the site timezone.
		$due_date_local_day = $due_date_utc instanceof \DateTimeImmutable
			? $due_date_utc->setTimezone( wp_timezone() )->format( 'Y-m-d' )
			: null;
		return array(
			'uuid'            => (string) $row['uuid'],
			'number'          => $id,
			'page'            => array(
				'canonicalUrl' => (string) $row['canonical_url'],
				'pageKey'      => (string) $row['page_key'],
			),
			'anchor'          => is_array( $anchor ) ? $anchor : array(),
			'content'         => $excerpt && self::EXCERPT_LENGTH < mb_strlen( (string) $row['content'] ) ? mb_substr( (string) $row['content'], 0, self::EXCERPT_LENGTH ) . '…' : (string) $row['content'],
			'status'          => $stored_keys || in_array( (string) $row['status'], $this->allowed_statuses(), true ) ? (string) $row['status'] : $this->default_status(),
			'priority'        => $stored_keys || in_array( (string) $row['priority'], $this->allowed_priorities(), true ) ? (string) $row['priority'] : $this->default_priority(),
			'issueType'       => (string) $row['issue_type'],
			'assignee'        => null === $row['assignee_wp_user_id'] ? null : array( 'id' => (int) $row['assignee_wp_user_id'] ),
			'dueDateUtc'      => $due_date_utc instanceof \DateTimeImmutable ? $due_date_utc->format( DATE_RFC3339 ) : null,
			'dueDateLocalDay' => $due_date_local_day,
			'author'          => array(
				'uuid'        => (string) $row['author_uuid'],
				'displayName' => (string) $row['author_name'],
			),
			'metadata'        => is_array( $metadata ) ? array_intersect_key( $metadata, array_flip( $excerpt ? array( 'browser', 'os', 'viewport', 'screen', 'scale' ) : array( 'browser', 'os', 'viewport', 'screen', 'scale', 'errors' ) ) ) : array(),
			'replyCount'      => $reply_counts[ $id ] ?? 0,
			'attachmentCount' => $attachment_counts[ $id ] ?? 0,
			'recordVersion'   => (int) $row['record_version'],
			// Explicit UTC offset, never mysql_to_rfc3339(): the core helper
			// drops the offset, which makes `new Date()` in the admin app
			// parse the value as site-local time.
			'createdAt'       => UtcTimestamp::from_string( (string) $row['created_at_utc'] )->iso8601(),
			'updatedAt'       => UtcTimestamp::from_string( (string) $row['updated_at_utc'] )->iso8601(),
		);
	}
}
