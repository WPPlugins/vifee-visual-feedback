<?php
declare(strict_types=1);

namespace Vifee\Delivery\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\Repository\WorkflowRepository;
use Vifee\Domain\WorkflowIssueType;
use Vifee\Domain\WorkflowKeys;
use Vifee\Domain\WorkflowStatus;
use Vifee\Infrastructure\Local\FixedWorkflowRepository;

final class RouteSchemas {
	private readonly WorkflowRepository $workflow;

	/**
	 * The workflow is injected so a paid add-on that adds custom statuses
	 * widens REST validation automatically. It defaults to the fixed free
	 * workflow because several controllers still build their own schemas.
	 */
	public function __construct( ?WorkflowRepository $workflow = null ) {
		$this->workflow = $workflow ?? new FixedWorkflowRepository();
	}

	/** @return list<string> Status keys, so controllers can filter without owning workflow literals. */
	public function status_keys(): array {
		return $this->workflow->status_keys();
	}

	/**
	 * The full status objects — key, label, accent colour, default flag — in
	 * workflow order. Consumed by the admin board's inline config.
	 *
	 * @return list<array{key:string,label:string,color:string,isDefault:bool}>
	 */
	public function statuses(): array {
		return array_map(
			static fn ( WorkflowStatus $status ): array => $status->to_array(),
			$this->workflow->statuses()
		);
	}

	/** @return list<string> */
	public function priority_keys(): array {
		return $this->workflow->priority_keys();
	}

	/** @return list<array{key:string,label:string,color:string}> */
	public function issue_types(): array {
		return array_map(
			static fn ( WorkflowIssueType $type ): array => $type->to_array(),
			$this->workflow->issue_types()
		);
	}

	/** @return list<string> */
	public function issue_type_keys(): array {
		return $this->workflow->issue_type_keys();
	}

	/** The same allow-lists as a value object, for the domain layer's constructor validation. */
	public function workflow_keys(): WorkflowKeys {
		return WorkflowKeys::from( $this->workflow );
	}

	public function create_feedback(): array {
		return array(
			'type'                 => 'object',
			'additionalProperties' => false,
			'required'             => array( 'page', 'anchor', 'content', 'priority', 'metadata' ),
			'properties'           => array(
				'page'            => $this->page(),
				'anchor'          => $this->anchor(),
				'content'         => array(
					'type'      => 'string',
					'minLength' => 1,
					// WP validates maxLength in BYTES while the domain limit is
					// 10000 CHARACTERS (mb_strlen, see FeedbackDraft/ReplyDraft).
					// 40000 = worst-case UTF-8 (4 B/char): the schema only cuts
					// off absurd payloads early; the character-exact rule and
					// its accurate error message live in the domain.
					'maxLength' => 40000,
				),
				'priority'        => array(
					'type' => 'string',
					'enum' => $this->workflow->priority_keys(),
				),
				'issueType'       => array(
					'type' => 'string',
					'enum' => array_merge( array( '' ), $this->workflow->issue_type_keys() ),
				),
				'attachmentUuids' => array(
					'type'        => 'array',
					'maxItems'    => 4,
					'uniqueItems' => true,
					'items'       => $this->uuid(),
				),
				'metadata'        => $this->metadata(),
			),
		);
	}

	public function update_feedback(): array {
		return array(
			'type'                 => 'object',
			'additionalProperties' => false,
			'minProperties'        => 1,
			'properties'           => array(
				'content'   => array(
					'type'      => 'string',
					'minLength' => 1,
					// Bytes-vs-characters: see create_feedback().
					'maxLength' => 40000,
				),
				'status'    => array(
					'type' => 'string',
					'enum' => $this->workflow->status_keys(),
				),
				'priority'  => array(
					'type' => 'string',
					'enum' => $this->workflow->priority_keys(),
				),
				'issueType' => array(
					'type' => 'string',
					'enum' => array_merge( array( '' ), $this->workflow->issue_type_keys() ),
				),
				// Manager-only triage fields; the capability gate and the
				// clear sentinels (0 / '') live in FeedbackController::update().
				'assignee'  => array(
					'type'    => 'integer',
					'minimum' => 0,
				),
				'dueDate'   => array(
					'type' => 'string',
				),
			),
		);
	}

	public function update_reply(): array {
		$content = $this->create_reply()['properties']['content'];
		return array(
			'type'                 => 'object',
			'additionalProperties' => false,
			'required'             => array( 'content' ),
			'properties'           => array( 'content' => $content ),
		);
	}

	public function create_reply(): array {
		return array(
			'type'                 => 'object',
			'additionalProperties' => false,
			'required'             => array( 'content' ),
			'properties'           => array(
				'content'         => array(
					'type'      => 'string',
					'minLength' => 1,
					// Bytes-vs-characters: see create_feedback().
					'maxLength' => 40000,
				),
				'attachmentUuids' => array(
					'type'        => 'array',
					'maxItems'    => 3,
					'uniqueItems' => true,
					'items'       => $this->uuid(),
				),
			),
		);
	}

	public function activate_review(): array {
		return array(
			'type'                 => 'object',
			'additionalProperties' => false,
			'required'             => array( 'token', 'name' ),
			'properties'           => array(
				'token' => array(
					'type'      => 'string',
					'minLength' => 32,
					'maxLength' => 200,
				),
				'name'  => array(
					'type'      => 'string',
					'minLength' => 1,
					'maxLength' => 80,
				),
				'email' => array(
					'type'      => array( 'string', 'null' ),
					'format'    => 'email',
					'maxLength' => 254,
				),
			),
		);
	}

	private function page(): array {
		return array(
			'type'                 => 'object',
			'additionalProperties' => false,
			'required'             => array( 'canonicalUrl' ),
			'properties'           => array(
				'canonicalUrl' => array(
					'type'      => 'string',
					'format'    => 'uri',
					'maxLength' => 2048,
				),
				// Accepted for older widget builds; the key is always derived
				// server-side from canonicalUrl.
				'pageKey'      => array(
					'type'      => 'string',
					'minLength' => 1,
					'maxLength' => 2048,
				),
			),
		);
	}

	private function anchor(): array {
		$nullable_string = array(
			'type'      => array( 'string', 'null' ),
			'maxLength' => 2048,
		);
		$nullable_offset = array(
			'type'    => array( 'number', 'null' ),
			'minimum' => 0,
			'maximum' => 1,
		);
		return array(
			'type'                 => 'object',
			'additionalProperties' => false,
			'required'             => array( 'xPct', 'yPct', 'elementSelector', 'elementXPath', 'elementXOffset', 'elementYOffset' ),
			'properties'           => array(
				'xPct'            => array(
					'type'    => 'number',
					'minimum' => 0,
					'maximum' => 100,
				),
				'yPct'            => array(
					'type'    => 'number',
					'minimum' => 0,
					'maximum' => 100,
				),
				'elementSelector' => $nullable_string,
				'elementXPath'    => $nullable_string,
				'elementXOffset'  => $nullable_offset,
				'elementYOffset'  => $nullable_offset,
			),
		);
	}

	private function metadata(): array {
		return array(
			'type'                 => 'object',
			'additionalProperties' => false,
			'properties'           => array(
				'browser'  => array(
					'type'      => 'string',
					'maxLength' => 120,
				),
				'os'       => array(
					'type'      => 'string',
					'maxLength' => 120,
				),
				'viewport' => array(
					'type'      => 'string',
					'pattern'   => '^\\d+x\\d+$',
					'maxLength' => 32,
				),
				'screen'   => array(
					'type'      => 'string',
					'pattern'   => '^\\d+x\\d+$',
					'maxLength' => 32,
				),
				'scale'    => array(
					'type'      => 'string',
					'pattern'   => '^\\d+(?:\\.\\d+)?%$',
					'maxLength' => 16,
				),
				// Bounded on every axis: a browser can produce errors far faster
				// than a reviewer can write, and this lands in a longtext column.
				'errors'   => array(
					'type'     => 'array',
					'maxItems' => 10,
					'items'    => array(
						'type'                 => 'object',
						'additionalProperties' => false,
						'required'             => array( 'message' ),
						'properties'           => array(
							'message' => array(
								'type'      => 'string',
								'minLength' => 1,
								'maxLength' => 400,
							),
							'source'  => array(
								'type'      => 'string',
								'maxLength' => 400,
							),
							'line'    => array(
								'type'    => 'integer',
								'minimum' => 0,
							),
						),
					),
				),
			),
		);
	}

	private function uuid(): array {
		return array(
			'type'    => 'string',
			'pattern' => '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$',
		);
	}
}
