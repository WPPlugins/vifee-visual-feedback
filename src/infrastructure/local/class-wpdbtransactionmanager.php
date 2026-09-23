<?php
declare(strict_types=1);

namespace Vifee\Infrastructure\Local;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use RuntimeException;
use Throwable;
use Vifee\Domain\Repository\TransactionManager;

final class WpdbTransactionManager implements TransactionManager {
	private int $depth = 0;

	public function __construct( private readonly \wpdb $wpdb ) {}

	public function run( callable $operation ): mixed {
		// wpdb has no SAVEPOINT support worth emulating here, so nesting is
		// flattened: only the OUTERMOST run() opens and closes the real
		// transaction. An exception anywhere unwinds every level (the outer
		// catch still performs the single ROLLBACK), which is the semantics
		// callers actually mean when a service calls another service.
		if ( 0 !== $this->depth ) {
			return $operation();
		}
		++$this->depth;
		try {
			if ( false === $this->wpdb->query( 'START TRANSACTION' ) ) {
				throw new RuntimeException( 'Could not start a database transaction: ' . $this->wpdb->last_error );
			}
			try {
				$result = $operation();
			} catch ( Throwable $error ) {
				$this->wpdb->query( 'ROLLBACK' );
				throw $error;
			}
			// A failed COMMIT must not report success: the operation already ran
			// in-session, but nothing is durable until this returns true/int.
			if ( false === $this->wpdb->query( 'COMMIT' ) ) {
				$this->wpdb->query( 'ROLLBACK' );
				throw new RuntimeException( 'Database transaction could not be committed: ' . $this->wpdb->last_error );
			}
			return $result;
		} finally {
			--$this->depth;
		}
	}
}
