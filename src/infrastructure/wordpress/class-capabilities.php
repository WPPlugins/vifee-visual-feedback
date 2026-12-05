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
 * `manage_vifee_feedback` is the single gate between a reader and a manager.
 * A typo in a bare string fails open or closed silently, and nothing in the
 * test suite would catch it, so every call site uses these constants.
 */
final class Capabilities {
	/** Opens the panel and the widget: reads all feedback, replies, changes status. */
	public const READ_FEEDBACK = 'read_vifee_feedback';

	/** The team's rights on feedback: triage, assignment, internal notes. */
	public const MANAGE_FEEDBACK = 'manage_vifee_feedback';

	/** Creates and revokes review links. */
	public const MANAGE_REVIEW_LINKS = 'manage_vifee_review_links';

	public const ALL = array( self::READ_FEEDBACK, self::MANAGE_FEEDBACK, self::MANAGE_REVIEW_LINKS );

	/** Settings, access and export: owners only. Never stored, computed by AccessSettings::filter_caps(). */
	public const ADMINISTER = 'administer_vifee';
}
