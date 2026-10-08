<?php
/**
 * Where an uploaded image came from.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use InvalidArgumentException;

/**
 * The distinction matters because the three sources map to distinct
 * capabilities, which the feature policy can enable or disable independently.
 * Without this the upload endpoint cannot tell them apart and any gating
 * would exist only in the browser.
 */
final class AttachmentSource {
	public const VIEWPORT = 'viewport';
	public const REGION   = 'region';
	public const FILE     = 'file';

	private const CAPABILITIES = array(
		self::VIEWPORT => 'viewport_screenshot',
		self::REGION   => 'region_screenshot',
		self::FILE     => 'image_upload',
	);

	private function __construct(
		private readonly string $value,
		private readonly string $capability
	) {}

	/**
	 * @param array<string, string> $extensions Add-on sources and the capability
	 *                                          each needs (AttachmentSources::capabilities()).
	 */
	public static function from_string( string $value, array $extensions = array() ): self {
		$value      = strtolower( trim( $value ) );
		$capability = self::CAPABILITIES[ $value ] ?? $extensions[ $value ] ?? null;
		if ( null === $capability ) {
			throw new InvalidArgumentException( esc_html__( 'Unsupported attachment source.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		return new self( $value, $capability );
	}

	public static function viewport(): self {
		return new self( self::VIEWPORT, self::CAPABILITIES[ self::VIEWPORT ] );
	}

	public static function is_built_in( string $value ): bool {
		return array_key_exists( $value, self::CAPABILITIES );
	}

	/** Screenshots and uploaded images; anything else came from an add-on. */
	public function is_image(): bool {
		return self::is_built_in( $this->value );
	}

	public function value(): string {
		return $this->value;
	}

	/** The capability that must be enabled for this source to be accepted. */
	public function required_capability(): string {
		return $this->capability;
	}
}
