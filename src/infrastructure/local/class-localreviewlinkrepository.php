<?php
declare(strict_types=1);

namespace Vifee\Infrastructure\Local;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use RuntimeException;
use Vifee\Domain\ReviewLink;
use Vifee\Domain\UtcTimestamp;
use Vifee\Domain\Uuid;
use Vifee\Domain\Repository\ReviewLinkRepository;

final class LocalReviewLinkRepository implements ReviewLinkRepository {
	public function __construct( private readonly \wpdb $wpdb, private readonly string $table, private readonly string $sessions_table ) {}

	public function save( ReviewLink $link ): void {
		$wp_user_id = str_starts_with( $link->created_by(), 'wp:' ) ? (int) substr( $link->created_by(), 3 ) : 0;
		$ok         = $this->wpdb->insert(
			$this->table,
			array(
				'uuid'                  => $link->uuid()->value(),
				'token_hash'            => $link->token_hash(),
				'created_by_wp_user_id' => $wp_user_id,
				'recipient_name'        => $link->recipient_name(),
				'expires_at_utc'        => $link->expires_at()?->database_value(),
				'revoked_at_utc'        => $link->revoked_at()?->database_value(),
				'created_at_utc'        => $link->created_at()->database_value(),
				'can_view'              => $link->allows_view() ? 1 : 0,
				'can_comment'           => $link->allows_comment() ? 1 : 0,
				'widget_mode'           => $link->mode(),
				'scope'                 => ReviewLink::normalise_scope( $link->scope() ),
				'page_key'              => $link->page_key(),
			),
			array( '%s', '%s', '%d', '%s', '%s', '%s', '%s', '%d', '%d', '%s', '%s', '%s' )
		);
		if ( false === $ok ) {
			throw new RuntimeException( 'Review link could not be saved.' );
		}
	}

	/** @return list<ReviewLink> */
	public function all(): array {
		$wpdb = $this->wpdb;
		$rows = $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM %i ORDER BY (revoked_at_utc IS NULL AND (expires_at_utc IS NULL OR expires_at_utc >= %s)) DESC, created_at_utc DESC, id DESC', $this->table, gmdate( 'Y-m-d H:i:s' ) ), ARRAY_A );
		return array_map( array( $this, 'hydrate' ), is_array( $rows ) ? $rows : array() );
	}

	public function find_by_token_hash( string $token_hash ): ?ReviewLink {
		$wpdb = $this->wpdb;
		$row  = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM %i WHERE token_hash = %s', $this->table, $token_hash ), ARRAY_A );
		return is_array( $row ) ? $this->hydrate( $row ) : null;
	}

	public function find( Uuid $uuid ): ?ReviewLink {
		$wpdb = $this->wpdb;
		$row  = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM %i WHERE uuid = %s', $this->table, $uuid->value() ), ARRAY_A );
		return is_array( $row ) ? $this->hydrate( $row ) : null;
	}

	public function revoke( Uuid $uuid, UtcTimestamp $at ): void {
		$wpdb = $this->wpdb;
		$wpdb->query(
			$wpdb->prepare(
				'UPDATE %i SET revoked_at_utc = %s WHERE uuid = %s AND revoked_at_utc IS NULL',
				$this->table,
				$at->database_value(),
				$uuid->value()
			)
		);
	}

	/** Removes a revoked link together with its sessions; false when the link is missing or still live. */
	public function delete_revoked( Uuid $uuid ): bool {
		$wpdb = $this->wpdb;
		$id   = $wpdb->get_var( $wpdb->prepare( 'SELECT id FROM %i WHERE uuid = %s AND revoked_at_utc IS NOT NULL', $this->table, $uuid->value() ) );
		if ( null === $id ) {
			return false;
		}
		$wpdb->query( $wpdb->prepare( 'DELETE FROM %i WHERE review_link_id = %d', $this->sessions_table, (int) $id ) );
		return false !== $wpdb->query( $wpdb->prepare( 'DELETE FROM %i WHERE id = %d', $this->table, (int) $id ) );
	}

	public function local_id( Uuid $uuid ): int {
		$wpdb = $this->wpdb;
		$id   = $wpdb->get_var( $wpdb->prepare( 'SELECT id FROM %i WHERE uuid = %s', $this->table, $uuid->value() ) );
		if ( null === $id ) {
			throw new RuntimeException( 'Review link does not exist.' );
		}
		return (int) $id;
	}

	private function hydrate( array $row ): ReviewLink {
		return new ReviewLink(
			Uuid::from_string( $row['uuid'] ),
			$row['token_hash'],
			'wp:' . (int) $row['created_by_wp_user_id'],
			UtcTimestamp::from_string( $row['created_at_utc'] ),
			null === $row['expires_at_utc'] ? null : UtcTimestamp::from_string( $row['expires_at_utc'] ),
			null === $row['revoked_at_utc'] ? null : UtcTimestamp::from_string( $row['revoked_at_utc'] ),
			(string) ( $row['recipient_name'] ?? '' ),
			(bool) ( $row['can_view'] ?? 1 ),
			(bool) ( $row['can_comment'] ?? 1 ),
			ReviewLink::normalise_widget_mode( (string) ( $row['widget_mode'] ?? 'comment' ) ),
			ReviewLink::normalise_scope( (string) ( $row['scope'] ?? 'site' ) ),
			isset( $row['page_key'] ) ? (string) $row['page_key'] : null
		);
	}
}
