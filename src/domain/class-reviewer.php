<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use InvalidArgumentException;

final class Reviewer {
	public function __construct(
		private readonly Uuid $uuid,
		string $display_name,
		private readonly ?string $private_email = null,
		private readonly ?int $wp_user_id = null
	) {
		$this->display_name = trim( $display_name );
		if ( '' === $this->display_name || mb_strlen( $this->display_name ) > 80 ) {
			throw new InvalidArgumentException( __( 'Reviewer name must contain 1 to 80 characters.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
	}

	private readonly string $display_name;

	public function uuid(): Uuid {
		return $this->uuid; }
	public function display_name(): string {
		return $this->display_name; }
	public function private_email(): ?string {
		return $this->private_email; }
	public function wp_user_id(): ?int {
		return $this->wp_user_id; }

	public function public_actor(): Actor {
		return new Actor( 'reviewer:' . $this->uuid->value(), $this->display_name );
	}

	/** The stored author for a person in an external tool; the same person always maps to the same reviewer. */
	public static function for_integration( string $source, string $external_id, string $name ): self {
		$suffix = ucfirst( $source );
		$name   = trim( $name );
		$name   = '' === $name ? $suffix : trim( mb_substr( $name, 0, 80 - mb_strlen( $suffix ) - 3 ) ) . ' (' . $suffix . ')';
		return new self( Uuid::named( 'ext:' . $source . ':' . $external_id ), $name );
	}

	public function integration_actor(): Actor {
		return new Actor( 'reviewer:' . $this->uuid->value(), $this->display_name, true, true );
	}
}
