<?php
/**
 * A single issue type a feedback item can carry.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Mirrors WorkflowStatus: a stable machine key plus display text. Unlike
 * WorkflowPriority it carries no rank — issue type has no inherent order to
 * sort by.
 */
final class WorkflowIssueType {
	use WorkflowEntryValidation;

	private readonly string $key;
	private readonly string $label;

	public function __construct( string $key, string $label, private readonly bool $is_default = false ) {
		$this->key   = self::validate_key( $key, 'issue type' );
		$this->label = self::validate_label( $label, 'issue type' );
	}

	public function key(): string {
		return $this->key;
	}

	public function label(): string {
		return $this->label;
	}

	public function is_default(): bool {
		return $this->is_default;
	}

	/** @return array{key:string,label:string} */
	public function to_array(): array {
		return array(
			'key'   => $this->key,
			'label' => $this->label,
		);
	}
}
