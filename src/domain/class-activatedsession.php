<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

final class ActivatedSession {
	public function __construct(
		private readonly ReviewSession $session,
		private readonly Reviewer $reviewer,
		private readonly string $plain_secret,
		private readonly string $plain_csrf
	) {}

	public function session(): ReviewSession {
		return $this->session; }
	public function actor(): Actor {
		return $this->reviewer->public_actor(); }
	public function reviewer(): Reviewer {
		return $this->reviewer; }
	public function plain_secret(): string {
		return $this->plain_secret; }
	public function plain_csrf(): string {
		return $this->plain_csrf; }
}
