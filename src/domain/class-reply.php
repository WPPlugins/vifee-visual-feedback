<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

final class Reply {
	public function __construct(
		private readonly Uuid $uuid,
		private readonly Uuid $feedback_uuid,
		private readonly string $content,
		private readonly string $author_identity,
		private readonly string $author_display_name,
		private readonly UtcTimestamp $created_at,
		private readonly UtcTimestamp $updated_at,
		private readonly ?UtcTimestamp $edited_at = null
	) {}

	public function uuid(): Uuid {
		return $this->uuid; }
	public function feedback_uuid(): Uuid {
		return $this->feedback_uuid; }
	public function content(): string {
		return $this->content; }
	public function author_identity(): string {
		return $this->author_identity; }
	public function author_display_name(): string {
		return $this->author_display_name; }
	public function created_at(): UtcTimestamp {
		return $this->created_at; }
	public function updated_at(): UtcTimestamp {
		return $this->updated_at; }
	/** Set only when the text actually changed after posting. */
	public function edited_at(): ?UtcTimestamp {
		return $this->edited_at; }
}
