<?php
/**
 * Name, logo and colours a notification email is branded with.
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
		public readonly string $accent,
		public readonly string $on_accent
	) {}
}
