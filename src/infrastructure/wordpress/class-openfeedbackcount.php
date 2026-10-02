<?php
/**
 * Cached number of open (not archived) feedback items for the admin bar.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Infrastructure\WordPress;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Closure;

/**
 * The admin bar renders on every admin and front-end page for anyone who
 * may open the panel, so the COUNT behind it is kept in a transient and
 * dropped whenever feedback is created, updated, deleted or purged.
 */
final class OpenFeedbackCount {
	private const TRANSIENT = 'vifee_open_feedback_count';
	private const TTL       = 5 * MINUTE_IN_SECONDS;

	/** @param Closure(): int $count */
	public function __construct( private readonly Closure $count ) {}

	public function get(): int {
		$cached = get_transient( self::TRANSIENT );
		if ( false !== $cached ) {
			return (int) $cached;
		}
		$total = ( $this->count )();
		set_transient( self::TRANSIENT, $total, self::TTL );
		return $total;
	}

	public function forget(): void {
		delete_transient( self::TRANSIENT );
	}
}
