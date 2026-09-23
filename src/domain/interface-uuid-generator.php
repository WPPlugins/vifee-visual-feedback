<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

interface UuidGenerator {
	public function generate(): Uuid;
}
