<?php
/**
 * Deferred binary-file deletion.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Database rows and the binary files they reference cannot be deleted in one
 * atomic step: rows commit inside a transaction, while file removal can fail
 * on filesystem errors. Services therefore collect storage keys during the
 * transaction and hand them here AFTER it commits; flush() attempts immediate
 * deletion and anything that still fails stays queued for daily maintenance.
 */
interface StorageCleanupQueue {
	/** @param string[] $storage_keys */
	public function enqueue( array $storage_keys ): void;

	/** Attempt deletion of everything queued; keep only the failures queued. */
	public function flush(): void;
}
