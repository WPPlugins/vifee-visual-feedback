<?php
/**
 * Source of the statuses and priorities a site's workflow allows.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Domain\Repository;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\WorkflowIssueType;
use Vifee\Domain\WorkflowPriority;
use Vifee\Domain\WorkflowStatus;

/**
 * Free ships a fixed set. A paid add-on can replace the implementation through
 * the `vifee_workflow_repository` filter, and both the bootstrap payload and
 * the REST validation schemas widen automatically because they read from here
 * rather than from their own literal arrays.
 */
interface WorkflowRepository {
	/**
	 * Single source of truth for the free plugin's fixed workflow keys,
	 * referenced by every call site that needs a fallback whitelist when no
	 * custom WorkflowRepository was injected. Must stay in sync with
	 * FixedWorkflowRepository's statuses()/priorities()/issue_types().
	 *
	 * @var list<string>
	 */
	public const FIXED_STATUS_KEYS = array( 'open', 'in_progress', 'verification', 'resolved', 'archived' );

	/** @var list<string> */
	public const FIXED_PRIORITY_KEYS = array( 'low', 'normal', 'high', 'urgent' );

	/** @var list<string> */
	public const FIXED_ISSUE_TYPE_KEYS = array( 'bug', 'task', 'question', 'idea' );

	/**
	 * Status keys the free plugin's UI is keyed to by literal string — a custom
	 * workflow may relabel or recolour them but must keep them present. Only
	 * `archived` today: the admin board's Archive action and "moved to archive"
	 * copy reference it directly.
	 *
	 * @var list<string>
	 */
	public const RESERVED_STATUS_KEYS = array( 'archived' );

	/** Archived items live only in the admin panel; the widget never sees them. */
	public const ARCHIVED_STATUS = 'archived';

	/** @return list<WorkflowStatus> */
	public function statuses(): array;

	/** @return list<WorkflowPriority> */
	public function priorities(): array;

	/** @return list<WorkflowIssueType> */
	public function issue_types(): array;

	/** @return list<string> */
	public function status_keys(): array;

	/** @return list<string> */
	public function priority_keys(): array;

	/** @return list<string> */
	public function issue_type_keys(): array;

	public function default_status(): WorkflowStatus;

	public function default_priority(): WorkflowPriority;

	public function default_issue_type(): WorkflowIssueType;
}
