<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

final class Feedback {
	public function __construct(
		private readonly Uuid $uuid,
		private readonly PageIdentity $page,
		private readonly CommentAnchor $anchor,
		private readonly string $content,
		private readonly string $status,
		private readonly string $priority,
		private readonly string $issue_type,
		private readonly string $author_identity,
		private readonly array $metadata,
		private readonly int $record_version,
		private readonly UtcTimestamp $created_at,
		private readonly UtcTimestamp $updated_at,
		private readonly string $author_display_name = '',
		private readonly ?int $assignee_wp_user_id = null,
		private readonly ?string $due_date_utc = null,
		private readonly ?int $number = null
	) {}

	public function uuid(): Uuid {
		return $this->uuid; }
	public function page(): PageIdentity {
		return $this->page; }
	public function anchor(): CommentAnchor {
		return $this->anchor; }
	public function content(): string {
		return $this->content; }
	public function status(): string {
		return $this->status; }
	public function priority(): string {
		return $this->priority; }
	public function issue_type(): string {
		return $this->issue_type; }
	public function author_identity(): string {
		return $this->author_identity; }
	public function author_display_name(): string {
		return $this->author_display_name; }
	public function metadata(): array {
		return $this->metadata; }
	public function record_version(): int {
		return $this->record_version; }
	public function created_at(): UtcTimestamp {
		return $this->created_at; }
	public function updated_at(): UtcTimestamp {
		return $this->updated_at; }
	public function assignee_wp_user_id(): ?int {
		return $this->assignee_wp_user_id; }
	public function due_date_utc(): ?string {
		return $this->due_date_utc; }
	public function number(): ?int {
		return $this->number; }
}
