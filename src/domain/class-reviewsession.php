<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

final class ReviewSession {
	public function __construct(
		private readonly Uuid $uuid,
		private readonly Uuid $review_link_uuid,
		private readonly Uuid $reviewer_uuid,
		private readonly string $secret_hash,
		private readonly string $csrf_hash,
		private readonly UtcTimestamp $expires_at
	) {}

	public function uuid(): Uuid {
		return $this->uuid; }
	public function review_link_uuid(): Uuid {
		return $this->review_link_uuid; }
	public function reviewer_uuid(): Uuid {
		return $this->reviewer_uuid; }
	public function secret_hash(): string {
		return $this->secret_hash; }
	public function csrf_hash(): string {
		return $this->csrf_hash; }
	public function expires_at(): UtcTimestamp {
		return $this->expires_at; }

	public function is_active( UtcTimestamp $now ): bool {
		return ! $this->expires_at->is_before( $now );
	}
}
