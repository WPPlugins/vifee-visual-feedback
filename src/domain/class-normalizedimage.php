<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

final class NormalizedImage {
	public function __construct(
		private readonly string $bytes,
		private readonly string $mime_type,
		private readonly int $width,
		private readonly int $height
	) {}

	public function bytes(): string {
		return $this->bytes; }
	public function mime_type(): string {
		return $this->mime_type; }
	public function width(): int {
		return $this->width; }
	public function height(): int {
		return $this->height; }
}
