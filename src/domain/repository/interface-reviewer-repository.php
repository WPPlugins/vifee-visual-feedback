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
	 * when it cannot be decrypted, when its owner has not confirmed it yet, or
	 * when anybody with that address unsubscribed. Callers must not need to
	 * know which of those it was.
	 */
	public function notifiable_email( Uuid $uuid ): ?string;

	/**
	 * The unconfirmed address the caller may now send a confirmation link to,
	 * at most once a week per address, or null. Claiming records the send.
	 */
	public function claim_confirmation( Uuid $uuid ): ?string;

	/** Records that the owner of this reviewer's address confirmed it. Idempotent. */
	public function confirm_email( Uuid $uuid ): void;

	/** Records that this reviewer no longer wants mail. Idempotent. */
	public function unsubscribe( Uuid $uuid ): void;
}
