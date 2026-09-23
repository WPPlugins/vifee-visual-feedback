<?php
/**
 * Outbound mail transport.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Kept behind an interface so the notification rules can be unit tested with a
 * transport that records instead of sends. Delivery failures are reported by
 * return value rather than exceptions: a mail server refusing a connection must
 * never surface as an error on the request that created the feedback.
 */
interface Mailer {
	/**
	 * @param string $to      Recipient address.
	 * @param string $subject Plain-text subject.
	 * @param string $text    Plain-text body; always sent, as the alternative
	 *                        part when $html is given.
	 * @param string $html    Optional HTML body.
	 * @return bool True when the transport accepted the message.
	 */
	public function send( string $to, string $subject, string $text, string $html = '' ): bool;
}
