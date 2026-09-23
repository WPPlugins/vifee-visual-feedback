<?php
/**
 * Option-backed queue of binary files awaiting deletion.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Infrastructure\Local;

use Throwable;
use Vifee\Domain\BinaryStorage;
use Vifee\Domain\StorageCleanupQueue;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

final class LocalStorageCleanupQueue implements StorageCleanupQueue {
	private const QUEUE_OPTION      = 'vifee_pending_storage_cleanup';
	private const LOCK_TIMEOUT_SECS = 5;

	public function __construct( private readonly \wpdb $wpdb, private readonly BinaryStorage $storage ) {}

	public function enqueue( array $storage_keys ): void {
		$keys = array_values( array_unique( array_filter( array_map( 'strval', $storage_keys ) ) ) );
		if ( array() === $keys ) {
			return;
		}
		$this->with_lock(
			function () use ( $keys ): void {
				$queued = get_option( self::QUEUE_OPTION, array() );
				update_option(
					self::QUEUE_OPTION,
					array_values( array_unique( array_merge( is_array( $queued ) ? $queued : array(), $keys ) ) ),
					false
				);
			}
		);
	}

	public function flush(): void {
		$this->with_lock(
			function (): void {
				$queued = get_option( self::QUEUE_OPTION, array() );
				if ( ! is_array( $queued ) || array() === $queued ) {
					return;
				}
				$remaining = array();
				foreach ( $queued as $key ) {
					try {
						$this->storage->delete( (string) $key );
					} catch ( Throwable ) { // A failed deletion stays queued for daily maintenance.
						$remaining[] = (string) $key;
					}
				}
				if ( array() === $remaining ) {
					delete_option( self::QUEUE_OPTION );
				} else {
					update_option( self::QUEUE_OPTION, $remaining, false );
				}
			}
		);
	}

	/**
	 * A MySQL named lock serialises enqueue()/flush() across concurrent
	 * requests. Both do a read-modify-write on one WordPress option; without
	 * this, one request's flush() completing while another's enqueue() is
	 * mid-merge can silently lose one side's write (review doc §1.3) — a file
	 * stays on disk with no queued retry. If the lock cannot be acquired
	 * within the timeout (contention or a stuck session), the critical
	 * section still runs unlocked rather than dropping the caller's keys —
	 * no worse than the pre-fix behaviour, just not atomic that one time.
	 */
	private function with_lock( \Closure $critical_section ): void {
		$wpdb = $this->wpdb;
		$name = 'vifee_storage_cleanup_' . $wpdb->prefix;
		$got  = $wpdb->get_var( $wpdb->prepare( 'SELECT GET_LOCK(%s, %d)', $name, self::LOCK_TIMEOUT_SECS ) );
		try {
			$critical_section();
		} finally {
			if ( '1' === $got ) {
				$wpdb->query( $wpdb->prepare( 'SELECT RELEASE_LOCK(%s)', $name ) );
			}
		}
	}
}
