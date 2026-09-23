<?php
declare(strict_types=1);

namespace Vifee\Application;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use RuntimeException;

final class UnsupportedEnvironmentException extends RuntimeException {}
