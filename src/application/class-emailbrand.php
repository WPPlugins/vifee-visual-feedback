<?php
/**
 * Name and logo a notification email is branded with.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Application;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

final class EmailBrand {
	public function __construct(
		public readonly string $name,
		public readonly ?string $logo_url,
		public readonly int $logo_height = 28
	) {}
}
