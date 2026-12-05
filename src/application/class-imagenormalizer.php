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
	private const MAX_BYTES = 5242880;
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
			throw new InvalidArgumentException( __( 'Image must not exceed 5 MB.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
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
		if ( 'image/jpeg' === $detected_mime ) {
			// Re-encoding drops the EXIF tag a phone sets instead of rotating the pixels.
			$image  = $this->oriented( $image, $bytes );
			$width  = imagesx( $image );
			$height = imagesy( $image );
		}
		// imagewebp() writes nothing for a palette image (8-bit PNG).
		if ( ! imageistruecolor( $image ) ) {
			imagepalettetotruecolor( $image );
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

	private function oriented( \GdImage $image, string $jpeg ): \GdImage {
		if ( ! function_exists( 'exif_read_data' ) ) {
			return $image;
		}
		$stream = fopen( 'php://memory', 'r+' ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fopen -- in-memory stream, no file is touched.
		if ( false === $stream ) {
			return $image;
		}
		fwrite( $stream, $jpeg ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fwrite -- in-memory stream.
		rewind( $stream );
		$exif = @exif_read_data( $stream, 'IFD0' ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged -- malformed EXIF only warns; the image is then left as it is.
		fclose( $stream ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose -- in-memory stream.
		$orientation = is_array( $exif ) ? (int) ( $exif['Orientation'] ?? 1 ) : 1;
		// Counter-clockwise degrees (imagerotate) and whether to mirror, per EXIF orientation 2-8.
		$steps = array(
			2 => array( 0, true ),
			3 => array( 180, false ),
			4 => array( 180, true ),
			5 => array( 270, true ),
			6 => array( 270, false ),
			7 => array( 90, true ),
			8 => array( 90, false ),
		)[ $orientation ] ?? null;
		if ( null === $steps ) {
			return $image;
		}
		if ( 0 !== $steps[0] ) {
			$rotated = imagerotate( $image, $steps[0], 0 );
			$image   = false === $rotated ? $image : $rotated;
		}
		if ( $steps[1] ) {
			imageflip( $image, IMG_FLIP_HORIZONTAL );
		}
		return $image;
	}
}
