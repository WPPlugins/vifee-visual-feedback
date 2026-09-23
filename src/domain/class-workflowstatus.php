<?php
/**
 * A single workflow status a feedback item can be in.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * The key is the stable machine value stored in the database and accepted by
 * the REST API; the label is display text and may be translated or, in PRO,
 * chosen by the site owner. Keeping them apart is what lets a custom workflow
 * rename a status without rewriting stored rows.
 */
final class WorkflowStatus {
	use WorkflowEntryValidation;

	private readonly string $key;
	private readonly string $label;
	private readonly string $color;

	public function __construct( string $key, string $label, string $color, private readonly bool $is_default = false ) {
		$this->key   = self::validate_key( $key, 'status' );
		$this->label = self::validate_label( $label, 'status' );
		$this->color = self::validate_color( $color, 'status' );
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
