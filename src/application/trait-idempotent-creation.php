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
	 * @param \Closure():array{0: T, 1: bool} $create Runs inside the transaction; must itself check
	 *                                                $find_by_idempotency() first so a non-racing repeat
	 *                                                request also replays instead of duplicating, and
	 *                                                say whether it inserted.
	 * @param \Closure():?T $find_by_idempotency
	 * @return array{0: T, 1: bool} The row, and whether this call created it.
	 */
	private function create_idempotently( TransactionManager $transactions, \Closure $create, \Closure $find_by_idempotency ): array {
		try {
			return $transactions->run( $create );
		} catch ( ConflictException | RateLimitException | AccessDeniedException | NotFoundException $refused ) {
			// A decision, not a lost race: never "recover" it into a replay.
			throw $refused;
		} catch ( \RuntimeException $error ) {
			// Idempotency race: a parallel request with the same key won the
			// UNIQUE(actor_idempotency) insert. InnoDB only reports the
			// duplicate once the winner has COMMITTED, so a fresh read here
			// sees its row — replay it instead of surfacing a 500.
			$replayed = $find_by_idempotency();
			if ( null !== $replayed ) {
				return array( $replayed, false );
			}
			throw $error;
		}
	}
}
