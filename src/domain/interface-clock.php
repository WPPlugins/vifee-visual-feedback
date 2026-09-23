<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

interface Clock {
	public function now(): UtcTimestamp;
}
