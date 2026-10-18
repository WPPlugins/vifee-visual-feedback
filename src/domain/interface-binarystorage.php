<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

interface BinaryStorage {
	public function put( string $storage_key, string $bytes ): void;
	public function read( string $storage_key ): string;
	public function exists( string $storage_key ): bool;
	public function delete( string $storage_key ): void;
}
