<?php
/**
 * Manager activity write model contract.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Domain\Repository;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\Actor;
use Vifee\Domain\Uuid;

interface ActivityWriter {
	/** @param array<string, mixed> $payload */
	public function record( Uuid $feedback_uuid, Actor $actor, string $event_type, array $payload = array() ): void;

	public function delete_all_for_feedback( Uuid $feedback_uuid ): void;
}
