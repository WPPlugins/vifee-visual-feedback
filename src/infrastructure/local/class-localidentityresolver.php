<?php
declare(strict_types=1);

namespace Vifee\Infrastructure\Local;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use RuntimeException;
use Vifee\Domain\Actor;
use Vifee\Domain\Clock;
use Vifee\Domain\UuidGenerator;

final class LocalIdentityResolver {
	/** @var array<int, string> A batched list hydrates many rows of few authors. */
	private array $public_identities = array();

	public function __construct(
		private readonly \wpdb $wpdb,
		private readonly string $table,
		private readonly UuidGenerator $uuids,
		private readonly Clock $clock
	) {}

	/** The reviewers table this resolver reads/writes — lets a caller JOIN against it directly instead of paying one extra query per row (see LocalFeedbackRepository). */
	public function table(): string {
		return $this->table;
	}

	public function local_id( Actor $actor ): int {
		$wpdb = $this->wpdb;
		if ( str_starts_with( $actor->identity(), 'wp:' ) ) {
			$wp_user_id = (int) substr( $actor->identity(), 3 );
			$row        = $wpdb->get_row( $wpdb->prepare( 'SELECT id, display_name FROM %i WHERE wp_user_id = %d', $this->table, $wp_user_id ), ARRAY_A );
			if ( ! is_array( $row ) ) {
				return $this->insert( $actor, $wp_user_id );
			}
			// The row is created on first contact and reused forever; the name
			// has to follow the account or a renamed user keeps signing feedback
			// with a name that is no longer theirs.
			$name = mb_substr( trim( $actor->display_name() ), 0, 80 );
			if ( '' !== $name && $name !== (string) $row['display_name'] ) {
				$wpdb->update( $this->table, array( 'display_name' => $name ), array( 'id' => (int) $row['id'] ), array( '%s' ), array( '%d' ) );
			}
			return (int) $row['id'];
		}

		if ( str_starts_with( $actor->identity(), 'reviewer:' ) ) {
			$uuid = substr( $actor->identity(), 9 );
			$id   = $wpdb->get_var( $wpdb->prepare( 'SELECT id FROM %i WHERE uuid = %s', $this->table, $uuid ) );
			if ( null !== $id ) {
				return (int) $id; }
		}

		throw new RuntimeException( 'Actor has no local reviewer identity.' );
	}

	public function public_identity( int $local_id ): string {
		if ( isset( $this->public_identities[ $local_id ] ) ) {
			return $this->public_identities[ $local_id ];
		}
		$wpdb = $this->wpdb;
		$row  = $wpdb->get_row( $wpdb->prepare( 'SELECT uuid, wp_user_id FROM %i WHERE id = %d', $this->table, $local_id ), ARRAY_A );
		if ( ! is_array( $row ) ) {
			throw new RuntimeException( 'Reviewer identity is missing.' ); }
		$this->public_identities[ $local_id ] = null !== $row['wp_user_id'] ? 'wp:' . (int) $row['wp_user_id'] : 'reviewer:' . $row['uuid'];
		return $this->public_identities[ $local_id ];
	}

	private function insert( Actor $actor, ?int $wp_user_id ): int {
		$wpdb = $this->wpdb;
		$now  = $this->clock->now()->database_value();
		// display_name is a NOT NULL varchar(80) and the domain treats it as
		// required (see Reviewer): an empty WP display_name would make
		// every later hydrate of this author throw, so fall back to something
		// stable instead of persisting a row that breaks its own threads.
		$name = trim( (string) $actor->display_name() );
		if ( '' === $name ) {
			$name = null === $wp_user_id
				? __( 'Guest reviewer', 'vifee-visual-feedback' )
				: __( 'WordPress user', 'vifee-visual-feedback' );
		}
		$name = mb_substr( $name, 0, 80 );
		$ok   = $wpdb->insert(
			$this->table,
			array(
				'uuid'           => $this->uuids->generate()->value(),
				'wp_user_id'     => $wp_user_id,
				'display_name'   => $name,
				'created_at_utc' => $now,
				'updated_at_utc' => $now,
			),
			array( '%s', '%d', '%s', '%s', '%s' )
		);
		if ( false === $ok ) {
			// UNIQUE(wp_user_id) lost a race against a parallel first request
			// for the same WP user: its row is committed by now — return it. A
			// locking read sees it even inside the caller's REPEATABLE READ snapshot.
			if ( null !== $wp_user_id ) {
				$existing = $wpdb->get_var( $wpdb->prepare( 'SELECT id FROM %i WHERE wp_user_id = %d LOCK IN SHARE MODE', $this->table, $wp_user_id ) );
				if ( null !== $existing ) {
					return (int) $existing;
				}
			}
			throw new RuntimeException( 'Reviewer identity could not be created.' );
		}
		return (int) $wpdb->insert_id;
	}
}
