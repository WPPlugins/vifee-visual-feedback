<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

final class Attachment {
	public function __construct(
		private readonly Uuid $uuid,
		private readonly string $owner_identity,
		private readonly string $state,
		private readonly string $storage_key,
		private readonly string $filename,
		private readonly string $mime_type,
		private readonly int $byte_size,
		private readonly int $width,
		private readonly int $height,
		private readonly UtcTimestamp $created_at
	) {}

	public function uuid(): Uuid {
		return $this->uuid; }
	public function is_image(): bool {
		return str_starts_with( $this->mime_type, 'image/' ); }
	public function owner_identity(): string {
		return $this->owner_identity; }
	public function state(): string {
		return $this->state; }
	public function storage_key(): string {
		return $this->storage_key; }
	public function filename(): string {
		return $this->filename; }
	public function mime_type(): string {
		return $this->mime_type; }
	public function byte_size(): int {
		return $this->byte_size; }
	public function width(): int {
		return $this->width; }
	public function height(): int {
		return $this->height; }
	public function created_at(): UtcTimestamp {
		return $this->created_at; }
	public function is_temporary(): bool {
		return 'temporary' === $this->state; }
}
