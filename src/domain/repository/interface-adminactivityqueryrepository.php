<?php
/**
 * Manager activity read model contract.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Domain\Repository;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\Uuid;

interface AdminActivityQueryRepository {
	/** @return list<array<string, mixed>> */
	public function list_for_feedback( Uuid $feedback_uuid ): array;
}
