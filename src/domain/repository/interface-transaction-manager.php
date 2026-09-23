<?php
declare(strict_types=1);

namespace Vifee\Domain\Repository;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

interface TransactionManager {
	public function run( callable $operation ): mixed;
}
