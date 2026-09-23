<?php
/**
 * The plugin's custom WordPress capabilities.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Infrastructure\WordPress;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * `manage_vifee_feedback` is the single gate between a reader and a manager,
 * and it used to be typed as a bare string in fourteen places — the installer
 * that grants it, five REST permission callbacks, the admin page, the actor
 * resolver and the notification recipient query. A typo in any one of them
 * fails open or closed silently, and nothing in the test suite would catch it
 * because each site spells its own copy correctly.
 */
final class Capabilities {
	/** Grants access to the feedback dashboard, settings, exports and triage. */
	public const MANAGE_FEEDBACK = 'manage_vifee_feedback';
}
