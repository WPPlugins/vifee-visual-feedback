<?php
/**
 * A single priority a feedback item can carry.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Mirrors WorkflowStatus: a stable machine key plus display text. Priorities
 * additionally carry a rank so ordering is a property of the workflow rather
 * than a hardcoded FIELD() list in a query.
 */
final class WorkflowPriority {
	use WorkflowEntryValidation;

	private readonly string $key;
	private readonly string $label;

	public function __construct( string $key, string $label, private readonly int $rank = 0, private readonly bool $is_default = false ) {
		$this->key   = self::validate_key( $key, 'priority' );
		$this->label = self::validate_label( $label, 'priority' );
	}

	public function key(): string {
		return $this->key;
	}

	public function label(): string {
		return $this->label;
	}

	public function rank(): int {
		return $this->rank;
	}

	public function is_default(): bool {
		return $this->is_default;
	}

	/** @return array{key:string,label:string,rank:int,isDefault:bool} */
	public function to_array(): array {
		return array(
			'key'       => $this->key,
			'label'     => $this->label,
			'rank'      => $this->rank,
			'isDefault' => $this->is_default,
		);
	}
}
