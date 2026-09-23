<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\Repository\WorkflowRepository;

/**
 * The status / priority / issue-type keys a site's workflow allows, as plain
 * strings.
 *
 * Domain value objects ({@see FeedbackDraft}, {@see FeedbackChanges}) validate
 * against an instance of this instead of their own literal arrays, so a paid
 * add-on that widens the workflow through the `vifee_workflow_repository` filter
 * is accepted by the domain and not only by the REST schema. Callers that do not
 * have a repository to hand pass nothing and get {@see self::fixed()}.
 */
final class WorkflowKeys {
	/**
	 * @param list<string> $statuses
	 * @param list<string> $priorities
	 * @param list<string> $issue_types
	 * @param string       $default_status
	 */
	private function __construct(
		private readonly array $statuses,
		private readonly array $priorities,
		private readonly array $issue_types,
		private readonly string $default_status
	) {}

	/** The free plugin's fixed sets — the single source of truth is the interface. */
	public static function fixed(): self {
		return new self(
			WorkflowRepository::FIXED_STATUS_KEYS,
			WorkflowRepository::FIXED_PRIORITY_KEYS,
			WorkflowRepository::FIXED_ISSUE_TYPE_KEYS,
			'open'
		);
	}

	public static function from( WorkflowRepository $workflow ): self {
		return new self(
			$workflow->status_keys(),
			$workflow->priority_keys(),
			$workflow->issue_type_keys(),
			$workflow->default_status()->key()
		);
	}

	/** @return list<string> */
	public function statuses(): array {
		return $this->statuses;
	}

	/** @return list<string> */
	public function priorities(): array {
		return $this->priorities;
	}

	/** @return list<string> */
	public function issue_types(): array {
		return $this->issue_types;
	}

	public function default_status(): string {
		return $this->default_status;
	}

	public function allows_status( string $key ): bool {
		return in_array( $key, $this->statuses, true );
	}

	public function allows_priority( string $key ): bool {
		return in_array( $key, $this->priorities, true );
	}

	public function allows_issue_type( string $key ): bool {
		return in_array( $key, $this->issue_types, true );
	}
}
