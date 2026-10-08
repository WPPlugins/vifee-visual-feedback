<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use InvalidArgumentException;

/** Feedback carries up to three images and one other attachment (an add-on's recording); a reply carries images only. */
final class AttachmentMix {
	/** @param Attachment[] $attachments */
	public static function assert_for_feedback( array $attachments ): void {
		$images = count( array_filter( $attachments, static fn ( Attachment $attachment ): bool => $attachment->is_image() ) );
		if ( 3 < $images || 1 < count( $attachments ) - $images ) {
			throw new InvalidArgumentException( __( 'Feedback accepts at most three images and one other attachment.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
	}

	/** @param Attachment[] $attachments */
	public static function assert_for_reply( array $attachments ): void {
		foreach ( $attachments as $attachment ) {
			if ( ! $attachment->is_image() ) {
				throw new InvalidArgumentException( __( 'Replies accept images only.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
			}
		}
	}
}
