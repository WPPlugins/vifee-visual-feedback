<?php
/**
 * Which notifications a site sends, and to whom.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Application;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Guest replies are opt-in and default to off. A reviewer who typed an email
 * to identify themselves has not thereby asked to be mailed, and a feedback
 * tool that starts mailing people who never asked is the fastest route to
 * being marked as spam.
 *
 * Smart is the middle ground between immediate and daily: managers drop to
 * digest-only so new events never ping the whole triage list, while the two
 * personally-addressed paths (assignment mail, thread-author copies) stay
 * instant because each names exactly one person who asked to own or follow
 * that thread.
 */
final class NotificationSettings {
	public const MODE_IMMEDIATE = 'immediate';
	public const MODE_DAILY     = 'daily';
	public const MODE_SMART     = 'smart';
	public const MODE_OFF       = 'off';

	public const OPTION_MODE       = 'vifee_notification_mode';
	public const OPTION_RECIPIENTS = 'vifee_notification_recipients';
	public const OPTION_GUEST      = 'vifee_notification_guest_replies';

	/** @param list<string> $manager_recipients */
	public function __construct(
		private readonly string $mode = self::MODE_IMMEDIATE,
		private readonly array $manager_recipients = array(),
		private readonly bool $guest_reply_notifications = false
	) {}


	public function mode(): string {
		// Fail CLOSED to OFF: a typo in the stored option must not silently
		// enable the most intrusive behaviour (a mail after every event).
		return in_array( $this->mode, array( self::MODE_IMMEDIATE, self::MODE_DAILY, self::MODE_SMART, self::MODE_OFF ), true )
			? $this->mode
			: self::MODE_OFF;
	}

	public function sends_immediately(): bool {
		return self::MODE_IMMEDIATE === $this->mode();
	}

	public function sends_daily_digest(): bool {
		return in_array( $this->mode(), array( self::MODE_DAILY, self::MODE_SMART ), true );
	}

	/**
	 * Whether reply threads may notify their authors instantly. True for
	 * immediate and smart; daily and off keep everything between digests.
	 */
	public function notifies_authors_instantly(): bool {
		return in_array( $this->mode(), array( self::MODE_IMMEDIATE, self::MODE_SMART ), true );
	}

	/** @return list<string> */
	public function manager_recipients(): array {
		return array_values( array_unique( array_filter( $this->manager_recipients ) ) );
	}

	public function notifies_guests_about_replies(): bool {
		return $this->guest_reply_notifications;
	}
}
