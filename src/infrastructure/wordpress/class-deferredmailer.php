<?php
/**
 * Sends queued mail after the HTTP response has been flushed.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Infrastructure\WordPress;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Throwable;
use Vifee\Domain\Mailer;

final class DeferredMailer implements Mailer {
	/** @var list<array{0:string,1:string,2:string,3:string}> */
	private array $queue = array();

	public function __construct( private readonly Mailer $inner ) {}

	public function send( string $to, string $subject, string $text, string $html = '' ): bool {
		if ( ! is_email( $to ) ) {
			return false;
		}
		if ( array() === $this->queue ) {
			// Last: flush() ends the response with fastcgi_finish_request(), after
			// which no other plugin's shutdown callback could send output or headers.
			add_action( 'shutdown', array( $this, 'flush' ), PHP_INT_MAX );
		}
		$this->queue[] = array( $to, $subject, $text, $html );
		return true;
	}

	public function flush(): void {
		if ( function_exists( 'fastcgi_finish_request' ) ) {
			fastcgi_finish_request();
		} elseif ( function_exists( 'litespeed_finish_request' ) ) {
			litespeed_finish_request();
		}
		$queue       = $this->queue;
		$this->queue = array();
		foreach ( $queue as $message ) {
			try {
				$this->inner->send( ...$message );
			} catch ( Throwable ) { // phpcs:ignore Generic.CodeAnalysis.EmptyStatement.DetectedCatch -- the response is already gone; nobody to report to.
			}
		}
	}
}
