<?php
/**
 * Manager feedback query contract.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Domain\Repository;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

interface AdminFeedbackQueryRepository {
	/**
	 * @param array<string, mixed> $filters Sanitized query filters.
	 * @return array{items: list<array<string, mixed>>, total: int, page: int, perPage: int, totalPages: int}
	 */
	public function search( array $filters ): array;

	/**
	 * Counts feedback per status, applying every filter EXCEPT the status
	 * filter itself, so the tab counters stay correct regardless of which
	 * status tab is currently active.
	 *
	 * @param array<string, mixed> $filters Sanitized query filters (status is ignored).
	 * @return array<string, int> Count keyed by status ('open', 'in_progress', ...).
	 */
	public function status_counts( array $filters ): array;
}
