<?php
declare(strict_types=1);

namespace Vifee\Application;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use InvalidArgumentException;
use Vifee\Application\UnsupportedEnvironmentException;
use Vifee\Domain\NormalizedImage;

final class ImageNormalizer implements AttachmentContent {
	private const MAX_BYTES = 10485760;
	// A decoded truecolor GD buffer costs ~4 bytes per pixel PLUS the encoded
	// source and destination buffers. 12M px ≈ 48 MB of working memory — the
	// largest size that still fits WordPress's default WP_MEMORY_LIMIT (40M)
	// is NOT guaranteed, so this cap deliberately stays below it instead of
	// trusting "typical" php.ini values a shared host may override downward.
	private const MAX_PIXELS = 12000000;

	public function normalize( string $bytes ): NormalizedImage {
		if ( ! extension_loaded( 'gd' ) || ! function_exists( 'imagecreatefromstring' ) || ! function_exists( 'getimagesizefromstring' ) ) {
			throw new UnsupportedEnvironmentException( __( 'The server is missing the PHP GD extension required to process image attachments.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		if ( ! extension_loaded( 'fileinfo' ) || ! class_exists( '\finfo' ) ) {
			throw new UnsupportedEnvironmentException( __( 'The server is missing the fileinfo PHP extension required to process image attachments.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		if ( '' === $bytes || self::MAX_BYTES < strlen( $bytes ) ) {
			throw new InvalidArgumentException( __( 'Image must not exceed 10 MB.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		$detected_mime = ( new \finfo( FILEINFO_MIME_TYPE ) )->buffer( $bytes );
		if ( ! in_array( $detected_mime, array( 'image/png', 'image/jpeg', 'image/webp' ), true ) ) {
			throw new InvalidArgumentException( __( 'Uploaded data is not a supported image.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		$details = getimagesizefromstring( $bytes );
		if ( ! is_array( $details ) || empty( $details[0] ) || empty( $details[1] ) ) {
			throw new InvalidArgumentException( __( 'Uploaded data is not a valid image.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		$width  = (int) $details[0];
		$height = (int) $details[1];
		if ( self::MAX_PIXELS < $width * $height ) {
			throw new InvalidArgumentException( __( 'Image dimensions are too large.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		wp_raise_memory_limit( 'image' );
		$image = imagecreatefromstring( $bytes );
		if ( false === $image ) {
			throw new InvalidArgumentException( __( 'Image could not be decoded.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		// Preserve alpha for sources that have it: without blending disabled
		// and the alpha flag saved, transparent PNGs re-encoded to WebP come
		// out with black backgrounds.
		if ( function_exists( 'imagealphablending' ) && function_exists( 'imagesavealpha' ) ) {
			imagealphablending( $image, false );
			imagesavealpha( $image, true );
		}
		ob_start();
		$mime       = function_exists( 'imagewebp' ) ? 'image/webp' : 'image/png';
		$ok         = 'image/webp' === $mime ? imagewebp( $image, null, 86 ) : imagepng( $image, null, 8 );
		$normalized = ob_get_clean();
		if ( ! $ok || ! is_string( $normalized ) || '' === $normalized ) {
			throw new InvalidArgumentException( __( 'Image could not be normalized.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		return new NormalizedImage( $normalized, $mime, $width, $height );
	}
}
