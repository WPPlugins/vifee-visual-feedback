<?php
/**
 * Moves attachment files still named after their public UUID to a private key.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Infrastructure\Local;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Throwable;
use Vifee\Domain\BinaryStorage;
use Vifee\Domain\UuidGenerator;

/** Copy to the new key, repoint the row, then delete the old file. */
final class StorageRekeyMigration {
	public const HOOK        = 'vifee_rekey_storage';
	private const BATCH_SIZE = 100;

	private int $skipped = 0;

	public function __construct(
		private readonly \wpdb $wpdb,
		private readonly string $attachments_table,
		private readonly BinaryStorage $storage,
		private readonly UuidGenerator $uuids
	) {}

	/**
	 * Unreadable files are passed over and counted (skipped()): they stay under
	 * their old name until daily maintenance runs this again.
	 *
	 * @return bool True when no row is left to try in this pass.
	 */
	public function run( int $deadline ): bool {
		$wpdb    = $this->wpdb;
		$last_id = 0;
		while ( time() < $deadline ) {
			$rows = $wpdb->get_results(
				$wpdb->prepare( 'SELECT id, storage_key FROM %i WHERE storage_key = uuid AND id > %d ORDER BY id ASC LIMIT %d', $this->attachments_table, $last_id, self::BATCH_SIZE ),
				ARRAY_A
			);
			if ( ! is_array( $rows ) || array() === $rows ) {
				return true;
			}
			foreach ( $rows as $row ) {
				$last_id = (int) $row['id'];
				if ( ! $this->rekey( $last_id, (string) $row['storage_key'] ) ) {
					return false;
				}
			}
		}
		return false;
	}

	/** Unreadable files passed over by run(). */
	public function skipped(): int {
		return $this->skipped;
	}

	private function rekey( int $id, string $old_key ): bool {
		$new_key = $this->uuids->generate()->value();
		try {
			$bytes = $this->storage->read( $old_key );
		} catch ( Throwable ) {
			// Only a file that is really gone may be repointed without a copy;
			// one that is there but unreadable waits for the next run.
			try {
				if ( $this->storage->exists( $old_key ) ) {
					++$this->skipped;
					return true;
				}
			} catch ( Throwable ) {
				++$this->skipped;
				return true;
			}
			$bytes = null;
		}
		try {
			if ( null !== $bytes ) {
				$this->storage->put( $new_key, $bytes );
			}
		} catch ( Throwable ) {
			return false;
		}
		$updated = $this->wpdb->update( $this->attachments_table, array( 'storage_key' => $new_key ), array( 'id' => $id ), array( '%s' ), array( '%d' ) );
		if ( false === $updated ) {
			return false;
		}
		if ( 0 === $updated ) {
			// The row was deleted meanwhile, so nothing will ever point at the copy.
			if ( null !== $bytes ) {
				$this->storage->delete( $new_key );
			}
			return true;
		}
		if ( null !== $bytes ) {
			try {
				$this->storage->delete( $old_key );
			} catch ( Throwable ) { // phpcs:ignore Generic.CodeAnalysis.EmptyStatement.DetectedCatch -- a leftover copy under the old name is only a duplicate.
			}
		}
		return true;
	}
}
