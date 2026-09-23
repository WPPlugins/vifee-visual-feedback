<?php
declare(strict_types=1);

namespace Vifee\Application;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use RuntimeException;

final class RateLimitException extends RuntimeException {}
