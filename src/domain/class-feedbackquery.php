<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use InvalidArgumentException;

final class FeedbackQuery {
	public function __construct(
		private readonly ?string $page_key = null,
		private readonly array $statuses = array(),
		private readonly array $priorities = array(),
		private readonly array $issue_types = array(),
		private readonly string $sort = 'newest',
		private readonly ?array $uuid_source = null,
		private readonly ?string $excluded_status = null
	) {
		if ( ! in_array( $sort, array( 'newest', 'oldest', 'priority_high', 'priority_low' ), true ) ) {
			throw new InvalidArgumentException( __( 'Invalid feedback query.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
	}

	public function page_key(): ?string {
		return $this->page_key; }
	public function statuses(): array {
		return $this->statuses; }
	public function priorities(): array {
		return $this->priorities; }
	public function issue_types(): array {
		return $this->issue_types; }
	public function sort(): string {
		return $this->sort; }
	/** @return array{op:string,table:string,column:string,where:array<string,scalar>}|null */
	public function uuid_source(): ?array {
		return $this->uuid_source; }
	public function excluded_status(): ?string {
		return $this->excluded_status; }
}
