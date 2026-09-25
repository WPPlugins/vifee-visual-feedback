<?php
/**
 * The fixed workflow shipped with the free plugin.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Infrastructure\Local;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use RuntimeException;
use Vifee\Domain\Repository\WorkflowRepository;
use Vifee\Domain\WorkflowIssueType;
use Vifee\Domain\WorkflowPriority;
use Vifee\Domain\WorkflowStatus;

/**
 * Labels are translated here, in the infrastructure layer, so the domain value
 * objects stay free of WordPress. The keys must match the columns' stored
 * values and the `archived` status must be present: the widget sidebar and the
 * admin filters both offer it, and omitting it from the advertised list is what
 * previously left the bootstrap and the REST schema disagreeing.
 */
final class FixedWorkflowRepository implements WorkflowRepository {
	/** @var list<WorkflowStatus>|null */
	private ?array $statuses = null;

	/** @var list<WorkflowPriority>|null */
	private ?array $priorities = null;

	/** @var list<WorkflowIssueType>|null */
	private ?array $issue_types = null;

	/**
	 * default_status()/default_priority() silently pick the FIRST flagged
	 * item when several carry is_default=true — a custom workflow with a
	 * copy-paste mistake would bootstrap rows under the wrong status. Fail
	 * loudly instead.
	 *
	 * @param list<object> $items
	 */
	private function assert_single_default( array $items, string $kind ): void {
		$defaults = count( array_filter( $items, static fn ( object $item ): bool => (bool) $item->is_default() ) );
		if ( 1 !== $defaults ) {
			// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- developer-facing diagnostic; $kind is an internal literal, never user input.
			throw new RuntimeException( "Workflow {$kind} must define exactly one default, found {$defaults}." );
		}
	}

	/** @return list<WorkflowStatus> */
	public function statuses(): array {
		if ( null === $this->statuses ) {
			$this->statuses = array(
				new WorkflowStatus( 'open', __( 'To do', 'vifee-visual-feedback' ), '#3b82f6', true ),
				new WorkflowStatus( 'in_progress', __( 'In progress', 'vifee-visual-feedback' ), '#ff9d00' ),
				new WorkflowStatus( 'verification', __( 'Needs review', 'vifee-visual-feedback' ), '#8b5cf6' ),
				new WorkflowStatus( 'resolved', __( 'Done', 'vifee-visual-feedback' ), '#00a63e' ),
				new WorkflowStatus( 'archived', __( 'Archived', 'vifee-visual-feedback' ), '#a3a3a3' ),
			);
			$this->assert_single_default( $this->statuses, 'statuses' );
		}
		return $this->statuses;
	}

	/** @return list<WorkflowPriority> */
	public function priorities(): array {
		if ( null === $this->priorities ) {
			$this->priorities = array(
				new WorkflowPriority( 'low', __( 'Low', 'vifee-visual-feedback' ), 3 ),
				new WorkflowPriority( 'normal', __( 'Normal', 'vifee-visual-feedback' ), 2, true ),
				new WorkflowPriority( 'high', __( 'High', 'vifee-visual-feedback' ), 1 ),
				new WorkflowPriority( 'urgent', __( 'Urgent', 'vifee-visual-feedback' ), 0 ),
			);
			$this->assert_single_default( $this->priorities, 'priorities' );
		}
		return $this->priorities;
	}

	/** @return list<WorkflowIssueType> */
	public function issue_types(): array {
		if ( null === $this->issue_types ) {
			$this->issue_types = array(
				new WorkflowIssueType( 'bug', __( 'Bug', 'vifee-visual-feedback' ), false, '#dc2626' ),
				new WorkflowIssueType( 'task', __( 'Task', 'vifee-visual-feedback' ), true, '#0284c7' ),
				new WorkflowIssueType( 'question', __( 'Question', 'vifee-visual-feedback' ), false, '#7c3aed' ),
				new WorkflowIssueType( 'idea', __( 'Idea', 'vifee-visual-feedback' ), false, '#a16207' ),
			);
			$this->assert_single_default( $this->issue_types, 'issue types' );
		}
		return $this->issue_types;
	}

	/** @return list<string> */
	public function status_keys(): array {
		return array_map( static fn ( WorkflowStatus $status ): string => $status->key(), $this->statuses() );
	}

	/** @return list<string> */
	public function priority_keys(): array {
		return array_map( static fn ( WorkflowPriority $priority ): string => $priority->key(), $this->priorities() );
	}

	/** @return list<string> */
	public function issue_type_keys(): array {
		return array_map( static fn ( WorkflowIssueType $issue_type ): string => $issue_type->key(), $this->issue_types() );
	}

	public function default_status(): WorkflowStatus {
		foreach ( $this->statuses() as $status ) {
			if ( $status->is_default() ) {
				return $status;
			}
		}
		throw new RuntimeException( 'Workflow has no default status.' );
	}

	public function default_priority(): WorkflowPriority {
		foreach ( $this->priorities() as $priority ) {
			if ( $priority->is_default() ) {
				return $priority;
			}
		}
		throw new RuntimeException( 'Workflow has no default priority.' );
	}

	public function default_issue_type(): WorkflowIssueType {
		foreach ( $this->issue_types() as $issue_type ) {
			if ( $issue_type->is_default() ) {
				return $issue_type;
			}
		}
		throw new RuntimeException( 'Workflow has no default issue type.' );
	}
}
