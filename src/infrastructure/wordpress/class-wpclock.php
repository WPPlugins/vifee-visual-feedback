<?php
declare(strict_types=1);

namespace Vifee\Infrastructure\WordPress;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use DateTimeImmutable;
use DateTimeZone;
use Vifee\Domain\Clock;
use Vifee\Domain\UtcTimestamp;

final class WpClock implements Clock {
	public function now(): UtcTimestamp {
		return UtcTimestamp::from_date_time( new DateTimeImmutable( 'now', new DateTimeZone( 'UTC' ) ) );
	}
}
