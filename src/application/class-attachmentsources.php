<?php
/**
 * Attachment sources registered by add-ons.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Application;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\AttachmentSource;

final class AttachmentSources {

	/**
	 * @param array<string, string>            $capabilities
	 * @param array<string, AttachmentContent> $contents
	 */
	private function __construct(
		private readonly array $capabilities,
		private readonly array $contents
	) {}

	/**
	 * Keeps only well-formed entries: a lowercase key that is not a built-in
	 * source, a capability name and an AttachmentContent. Anything else is
	 * dropped, so a broken add-on cannot open an ungated upload path.
	 */
	public static function from_filter( mixed $entries ): self {
		$capabilities = array();
		$contents     = array();
		foreach ( is_array( $entries ) ? $entries : array() as $source => $entry ) {
			if ( ! is_string( $source ) || 1 !== preg_match( '/^[a-z][a-z0-9_]{0,31}$/', $source ) || AttachmentSource::is_built_in( $source ) ) {
				continue;
			}
			if ( ! is_array( $entry ) || ! is_string( $entry['capability'] ?? null ) || '' === $entry['capability'] || ! ( $entry['content'] ?? null ) instanceof AttachmentContent ) {
				continue;
			}
			$capabilities[ $source ] = $entry['capability'];
			$contents[ $source ]     = $entry['content'];
		}
		return new self( $capabilities, $contents );
	}

	/** @return array<string, string> Source => required capability. */
	public function capabilities(): array {
		return $this->capabilities;
	}

	/** @return array<string, AttachmentContent> */
	public function contents(): array {
		return $this->contents;
	}
}
