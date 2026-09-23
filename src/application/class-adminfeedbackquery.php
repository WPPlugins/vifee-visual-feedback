<?php
/**
 * Manager feedback read model.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Application;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\Repository\AdminFeedbackQueryRepository;

final class AdminFeedbackQuery {
	public function __construct( private readonly AdminFeedbackQueryRepository $repository ) {}

	/**
	 * @param array<string, mixed> $filters Sanitized query filters.
	 * @return array{items: list<array<string, mixed>>, total: int, page: int, perPage: int, totalPages: int, statusCounts: array<string, int>, truncated: bool}
	 */
	public function execute( array $filters ): array {
		$result                 = $this->repository->search( $filters );
		$result['statusCounts'] = $this->repository->status_counts( $filters );
		return $result;
	}
}
