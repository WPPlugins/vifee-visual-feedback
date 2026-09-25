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
	private readonly string $color;

	public function __construct( string $key, string $label, private readonly bool $is_default = false, string $color = '#6b7177' ) {
		$this->key   = self::validate_key( $key, 'issue type' );
		$this->label = self::validate_label( $label, 'issue type' );
		if ( 1 !== preg_match( '/^#[0-9a-f]{6}$/i', $color ) ) {
			throw new \InvalidArgumentException( 'Issue type colour must be #rrggbb.' );
		}
		$this->color = strtolower( $color );
	}

	public function key(): string {
		return $this->key;
	}

	public function label(): string {
		return $this->label;
	}

	public function color(): string {
		return $this->color;
	}

	public function is_default(): bool {
		return $this->is_default;
	}

	/** @return array{key:string,label:string,color:string,isDefault:bool} */
	public function to_array(): array {
		return array(
			'key'       => $this->key,
			'label'     => $this->label,
			'color'     => $this->color,
			'isDefault' => $this->is_default,
		);
	}
}
