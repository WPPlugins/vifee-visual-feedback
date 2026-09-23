<?php
declare(strict_types=1);

namespace Vifee\Domain\Repository;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\ReviewSession;

interface SessionRepository {
	public function save( ReviewSession $session ): void;
	public function find_by_secret_hash( string $secret_hash ): ?ReviewSession;
}
