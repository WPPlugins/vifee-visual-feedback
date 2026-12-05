<?php
/**
 * Local manager activity write model.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Infrastructure\Local;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use RuntimeException;
use Vifee\Domain\Actor;
use Vifee\Domain\Clock;
use Vifee\Domain\Repository\ActivityWriter;
use Vifee\Domain\Uuid;
use Vifee\Domain\UuidGenerator;

final class LocalActivityWriter implements ActivityWriter {
	public function __construct(
		private readonly \wpdb $wpdb,
		private readonly string $activity_table,
		private readonly string $feedback_table,
		private readonly LocalIdentityResolver $identities,
		private readonly UuidGenerator $uuids,
		private readonly Clock $clock
	) {}

	/** @param array<string, mixed> $payload */
	public function record( Uuid $feedback_uuid, Actor $actor, string $event_type, array $payload = array() ): void {
		$wpdb        = $this->wpdb;
		$feedback_id = (int) $wpdb->get_var(
			$wpdb->prepare( 'SELECT id FROM %i WHERE uuid = %s', $this->feedback_table, $feedback_uuid->value() )
		);
		if ( 0 === $feedback_id ) {
			return;
		}
		$encoded = wp_json_encode( $payload, JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE );
		if ( false === $encoded ) {
			throw new RuntimeException( 'Activity payload could not be encoded.' );
		}
		$wp_user_id = str_starts_with( $actor->identity(), 'wp:' ) ? (int) substr( $actor->identity(), 3 ) : null;
		$ok         = $wpdb->insert(
			$this->activity_table,
			array(
				'uuid'              => $this->uuids->generate()->value(),
				'feedback_id'       => $feedback_id,
				'actor_reviewer_id' => $this->identities->local_id( $actor ),
				'actor_wp_user_id'  => $wp_user_id,
				'event_type'        => $event_type,
				'payload_json'      => $encoded,
				'created_at_utc'    => $this->clock->now()->database_value(),
			),
			array( '%s', '%d', '%d', '%d', '%s', '%s', '%s' )
		);
		if ( false === $ok ) {
			throw new RuntimeException( 'Activity could not be recorded.' );
		}
	}

	public function delete_all_for_feedback( Uuid $feedback_uuid ): void {
		$wpdb   = $this->wpdb;
		$result = $wpdb->query(
			$wpdb->prepare(
				'DELETE a FROM %i a INNER JOIN %i f ON f.id = a.feedback_id WHERE f.uuid = %s',
				$this->activity_table,
				$this->feedback_table,
				$feedback_uuid->value()
			)
		);
		if ( false === $result ) {
			throw new RuntimeException( 'Thread activity could not be deleted.' );
		}
	}
}
