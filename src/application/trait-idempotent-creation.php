<?php
/**
 * Shared idempotency-race recovery for create() methods.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Application;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\Repository\TransactionManager;

trait IdempotentCreation {
	/**
	 * @template T
	 * @param \Closure():T   $create              Runs inside the transaction; must itself check
	 *                                             $find_by_idempotency() first so a non-racing repeat
	 *                                             request also replays instead of duplicating.
	 * @param \Closure():?T $find_by_idempotency
	 * @return T
	 */
	private function create_idempotently( TransactionManager $transactions, \Closure $create, \Closure $find_by_idempotency ) {
		try {
			return $transactions->run( $create );
		} catch ( \RuntimeException $error ) {
			// Idempotency race: a parallel request with the same key won the
			// UNIQUE(actor_idempotency) insert. InnoDB only reports the
			// duplicate once the winner has COMMITTED, so a fresh read here
			// sees its row — replay it instead of surfacing a 500.
			$replayed = $find_by_idempotency();
			if ( null !== $replayed ) {
				return $replayed;
			}
			throw $error;
		}
	}
}
