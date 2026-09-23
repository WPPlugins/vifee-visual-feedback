<?php
declare(strict_types=1);

namespace Vifee\Domain\Repository;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\ReviewLink;
use Vifee\Domain\UtcTimestamp;
use Vifee\Domain\Uuid;

interface ReviewLinkRepository {
	public function save( ReviewLink $link ): void;
	public function find_by_token_hash( string $token_hash ): ?ReviewLink;
	public function find( Uuid $uuid ): ?ReviewLink;
	public function revoke( Uuid $uuid, UtcTimestamp $at ): void;
}
