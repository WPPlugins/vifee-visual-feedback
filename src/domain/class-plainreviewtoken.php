<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

final class PlainReviewToken {
	public function __construct( private readonly Uuid $link_uuid, private readonly string $value ) {}
	public function link_uuid(): Uuid {
		return $this->link_uuid; }
	public function value(): string {
		return $this->value; }
}
