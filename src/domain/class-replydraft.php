<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use InvalidArgumentException;

final class ReplyDraft {
	private readonly string $content;

	/** @param Uuid[] $attachment_uuids */
	public function __construct(
		string $content,
		private readonly array $attachment_uuids = array()
	) {
		$this->content = CommentText::normalize( $content );
		if ( ! CommentText::is_within_limits( $this->content ) ) {
			throw new InvalidArgumentException( __( 'Reply content must contain between 1 and 10000 characters.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		if ( 3 < count( $attachment_uuids ) ) {
			throw new InvalidArgumentException( __( 'A reply can contain at most three attachments.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		foreach ( $attachment_uuids as $uuid ) {
			if ( ! $uuid instanceof Uuid ) {
				throw new InvalidArgumentException( __( 'Reply attachments must be UUID values.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
			}
		}
	}

	public function content(): string {
		return $this->content; }
	/** @return Uuid[] */
	public function attachment_uuids(): array {
		return $this->attachment_uuids; }
}
