<?php
/**
 * Defers building the real storage until a request actually touches a file.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Infrastructure\Local;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Closure;
use Vifee\Domain\BinaryStorage;

/** Building PrivateBinaryStorage loads wp-admin's filesystem classes, which a request that touches no file should not pay for. */
final class LazyBinaryStorage implements BinaryStorage {
	private ?BinaryStorage $inner = null;

	/** @param Closure(): BinaryStorage $factory */
	public function __construct( private readonly Closure $factory ) {}

	public function put( string $storage_key, string $bytes ): void {
		$this->inner()->put( $storage_key, $bytes );
	}

	public function read( string $storage_key ): string {
		return $this->inner()->read( $storage_key );
	}

	public function delete( string $storage_key ): void {
		$this->inner()->delete( $storage_key );
	}

	public function exists( string $storage_key ): bool {
		return $this->inner()->exists( $storage_key );
	}

	private function inner(): BinaryStorage {
		return $this->inner ??= ( $this->factory )();
	}
}
