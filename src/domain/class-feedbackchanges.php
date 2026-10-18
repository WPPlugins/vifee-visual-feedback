<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use InvalidArgumentException;

final class FeedbackChanges {
	private readonly ?string $content;

	/**
	 * Null means "not requested"; clearing assignment is expressed through
	 * the explicit clear flags, never by a magic value.
	 */
	public function __construct(
		?string $content = null,
		private readonly ?string $status = null,
		private readonly ?string $priority = null,
		private readonly ?string $issue_type = null,
		private readonly ?int $assignee_wp_user_id = null,
		private readonly ?string $due_date_utc = null,
		private readonly bool $clear_assignee = false,
		private readonly bool $clear_due_date = false,
		?WorkflowKeys $workflow = null
	) {
		$workflow ??= WorkflowKeys::fixed();

		$this->content = null === $content ? null : Mentions::plain( CommentText::normalize( $content ) );
		if ( null !== $this->content && ! CommentText::is_within_limits( $this->content ) ) {
			throw new InvalidArgumentException( __( 'Invalid feedback content.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		if ( null !== $status && ! $workflow->allows_status( $status ) ) {
			throw new InvalidArgumentException( __( 'Invalid feedback status.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		if ( null !== $priority && ! $workflow->allows_priority( $priority ) ) {
			throw new InvalidArgumentException( __( 'Invalid feedback priority.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		if ( null !== $issue_type && '' !== $issue_type && ! $workflow->allows_issue_type( $issue_type ) ) {
			throw new InvalidArgumentException( __( 'Invalid feedback issue type.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
	}

	public function content(): ?string {
		return $this->content; }
	public function status(): ?string {
		return $this->status; }
	public function priority(): ?string {
		return $this->priority; }
	public function issue_type(): ?string {
		return $this->issue_type; }
	/** Name says status because that is the only workflow field an author may change. */
	public function changes_status(): bool {
		return null !== $this->status; }
	public function assignee_wp_user_id(): ?int {
		return $this->assignee_wp_user_id; }
	public function due_date_utc(): ?string {
		return $this->due_date_utc; }
	public function clears_assignee(): bool {
		return $this->clear_assignee; }
	public function clears_due_date(): bool {
		return $this->clear_due_date; }
	public function changes_assignment(): bool {
		return null !== $this->assignee_wp_user_id || null !== $this->due_date_utc || $this->clear_assignee || $this->clear_due_date; }
}
