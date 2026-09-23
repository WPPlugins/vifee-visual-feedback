<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

interface FeaturePolicy {
	public function enabled( string $feature ): bool;
}
