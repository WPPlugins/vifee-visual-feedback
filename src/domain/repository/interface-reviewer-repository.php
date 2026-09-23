<?php
declare(strict_types=1);

namespace Vifee\Domain\Repository;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\Reviewer;
use Vifee\Domain\Uuid;

interface ReviewerRepository {
	public function save( Reviewer $reviewer ): void;
	public function find( Uuid $uuid ): ?Reviewer;

	/**
	 * The address to mail this reviewer at, or null when they never gave one,
	 * when it cannot be decrypted, or when they unsubscribed. Callers must not
	 * need to know which of those it was.
	 */
	public function notifiable_email( Uuid $uuid ): ?string;

	/** Records that this reviewer no longer wants mail. Idempotent. */
	public function unsubscribe( Uuid $uuid ): void;
}
