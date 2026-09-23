<?php
/**
 * Daily digest read model backed by wpdb.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Infrastructure\Local;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\Repository\DigestQuery;

final class LocalDigestQuery implements DigestQuery {
	private const MAX_SAMPLES = 5;

	public function __construct(
		private readonly \wpdb $wpdb,
		private readonly string $feedback_table,
		private readonly string $replies_table
	) {}

	/**
	 * @return array{feedbackCount:int,replyCount:int,pages:array<string,int>,samples:list<string>}
	 */
	public function summary_since( string $since_utc ): array {
		$wpdb = $this->wpdb;

		$feedback_count = (int) $wpdb->get_var(
			$wpdb->prepare( 'SELECT COUNT(*) FROM %i WHERE created_at_utc >= %s', $this->feedback_table, $since_utc )
		);
		$reply_count    = (int) $wpdb->get_var(
			$wpdb->prepare( 'SELECT COUNT(*) FROM %i WHERE created_at_utc >= %s', $this->replies_table, $since_utc )
		);

		$pages = array();
		$rows  = $wpdb->get_results(
			$wpdb->prepare(
				'SELECT canonical_url, COUNT(*) AS total FROM %i WHERE created_at_utc >= %s GROUP BY canonical_url ORDER BY total DESC LIMIT 20',
				$this->feedback_table,
				$since_utc
			),
			ARRAY_A
		);
		foreach ( is_array( $rows ) ? $rows : array() as $row ) {
			$pages[ (string) $row['canonical_url'] ] = (int) $row['total'];
		}

		$samples     = array();
		$sample_rows = $wpdb->get_results(
			$wpdb->prepare(
				'SELECT content FROM %i WHERE created_at_utc >= %s ORDER BY id DESC LIMIT %d',
				$this->feedback_table,
				$since_utc,
				self::MAX_SAMPLES
			),
			ARRAY_A
		);
		foreach ( is_array( $sample_rows ) ? $sample_rows : array() as $row ) {
			$samples[] = (string) $row['content'];
		}

		return array(
			'feedbackCount' => $feedback_count,
			'replyCount'    => $reply_count,
			'pages'         => $pages,
			'samples'       => $samples,
		);
	}
}
