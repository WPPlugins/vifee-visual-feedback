<?php
/**
 * Read model for the daily notification digest.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Domain\Repository;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Reads straight from the feedback and reply tables rather than the activity
 * log, because the digest must be correct regardless of how completely the
 * activity log happens to be populated.
 */
interface DigestQuery {
	/**
	 * @param string $since_utc `Y-m-d H:i:s` cutoff.
	 * @return array{feedbackCount:int,replyCount:int,pages:array<string,int>,samples:list<string>}
	 */
	public function summary_since( string $since_utc ): array;
}
