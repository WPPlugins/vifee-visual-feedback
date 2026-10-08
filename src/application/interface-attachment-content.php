<?php
/**
 * Turns uploaded bytes into what is stored for an attachment.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Application;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\NormalizedImage;

/**
 * Screenshots and images go through ImageNormalizer; an add-on that registers
 * its own source through `vifee_attachment_sources` brings its own check. A
 * non-image keeps the NormalizedImage shape: width and height describe what
 * it shows.
 */
interface AttachmentContent {
	/** @throws \InvalidArgumentException When the bytes are not acceptable. */
	public function normalize( string $bytes ): NormalizedImage;
}
