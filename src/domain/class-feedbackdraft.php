<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use InvalidArgumentException;

final class FeedbackDraft {
	public function __construct(
		private readonly PageIdentity $page,
		private readonly CommentAnchor $anchor,
		string $content,
		private readonly string $priority = 'normal',
		private readonly string $issue_type = '',
		private readonly array $attachment_uuids = array(),
		private readonly array $metadata = array(),
		?WorkflowKeys $workflow = null
	) {
		$this->workflow = $workflow ?? WorkflowKeys::fixed();

		// Feedback has no mentions; a token here would render as a real teammate chip.
		$this->content = Mentions::plain( CommentText::normalize( $content ) );
		if ( ! CommentText::is_within_limits( $this->content ) ) {
			throw new InvalidArgumentException( __( 'Feedback content must contain 1 to 10000 characters.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		if ( ! $this->workflow->allows_priority( $priority ) ) {
			throw new InvalidArgumentException( __( 'Unknown feedback priority.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		if ( '' !== $issue_type && ! $this->workflow->allows_issue_type( $issue_type ) ) {
			throw new InvalidArgumentException( __( 'Unknown feedback issue type.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		// WP's rest_is_array() accepts " " for a list, and the widget reads errors as one.
		if ( isset( $metadata['errors'] ) && ! ( is_array( $metadata['errors'] ) && array_is_list( $metadata['errors'] ) ) ) {
			throw new InvalidArgumentException( __( 'Captured errors must be a list.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		if ( count( $attachment_uuids ) > 4 || array_filter( $attachment_uuids, static fn ( $uuid ): bool => ! $uuid instanceof Uuid ) ) {
			throw new InvalidArgumentException( __( 'Feedback accepts at most four attachment UUIDs.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
	}

	private readonly string $content;
	private readonly WorkflowKeys $workflow;

	public function page(): PageIdentity {
		return $this->page; }
	public function anchor(): CommentAnchor {
		return $this->anchor; }
	public function content(): string {
		return $this->content; }
	public function status(): string {
		return $this->workflow->default_status(); }
	public function priority(): string {
		return $this->priority; }
	public function issue_type(): string {
		return $this->issue_type; }
	public function attachment_uuids(): array {
		return $this->attachment_uuids; }
	public function metadata(): array {
		return $this->metadata; }
}
