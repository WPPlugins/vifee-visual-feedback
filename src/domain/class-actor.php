<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

final class Actor {
	public function __construct(
		private readonly string $identity,
		private readonly string $display_name,
		private readonly bool $manager = false,
		private readonly bool $integration = false,
		private readonly bool $member = false
	) {}

	public function identity(): string {
		return $this->identity; }
	public function display_name(): string {
		return $this->display_name; }
	public function is_manager(): bool {
		return $this->manager; }
	/** Acts for a person in an external tool (e.g. a Trello board member), with the team's rights. */
	public function is_integration(): bool {
		return $this->integration; }
	/** A logged-in client: reads all feedback and may change any status, without the team's triage rights. */
	public function is_member(): bool {
		return $this->member; }

	/**
	 * Identity strings are `wp:<id>` or `reviewer:<uuid>`. These helpers are
	 * the ONLY sanctioned way to take them apart — scattered substr() calls
	 * broke silently when the prefix format evolved once already.
	 */
	public function is_wp_user(): bool {
		return str_starts_with( $this->identity, 'wp:' ); }
	public function wp_user_id(): ?int {
		return $this->is_wp_user() ? (int) substr( $this->identity, 3 ) : null; }
	public static function for_wp_user( int $user_id, string $display_name, bool $manager = false, bool $member = false ): self {
		return new self( 'wp:' . $user_id, $display_name, $manager, false, $member ); }
}
