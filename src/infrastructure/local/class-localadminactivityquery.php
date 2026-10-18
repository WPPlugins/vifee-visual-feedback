<?php
/**
 * Local manager activity read model.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Infrastructure\Local;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\Repository\AdminActivityQueryRepository;
use Vifee\Domain\Uuid;
use Vifee\Domain\UtcTimestamp;

final class LocalAdminActivityQuery implements AdminActivityQueryRepository {
	public function __construct(
		private readonly \wpdb $wpdb,
		private readonly string $activity_table,
		private readonly string $feedback_table
	) {}

	/** Guests can add history without limit over time; the drawer shows only the latest entries. */
	public const MAX_ENTRIES = 200;

	public function list_for_feedback( Uuid $feedback_uuid ): array {
		$wpdb = $this->wpdb;
		$rows = $wpdb->get_results(
			$wpdb->prepare(
				'SELECT * FROM (
					SELECT a.id, a.uuid, a.actor_reviewer_id, a.actor_wp_user_id, a.event_type, a.payload_json, a.created_at_utc
					FROM %i a INNER JOIN %i f ON f.id = a.feedback_id
					WHERE f.uuid = %s ORDER BY a.created_at_utc DESC, a.id DESC LIMIT %d
				) latest ORDER BY latest.created_at_utc ASC, latest.id ASC',
				$this->activity_table,
				$this->feedback_table,
				$feedback_uuid->value(),
				self::MAX_ENTRIES
			),
			ARRAY_A
		);
		return array_map( array( $this, 'present' ), is_array( $rows ) ? $rows : array() );
	}

	/** @param array<string, mixed> $row Database row. */
	private function present( array $row ): array {
		$payload = json_decode( (string) $row['payload_json'], true );
		return array(
			'uuid'      => (string) $row['uuid'],
			'eventType' => (string) $row['event_type'],
			'actor'     => null !== $row['actor_wp_user_id'] ? 'wp:' . (int) $row['actor_wp_user_id'] : 'reviewer',
			'payload'   => is_array( $payload ) ? $payload : array(),
			// See LocalAdminFeedbackQuery::present_row() — same offset bug, same fix.
			'createdAt' => UtcTimestamp::from_string( (string) $row['created_at_utc'] )->iso8601(),
		);
	}
}
