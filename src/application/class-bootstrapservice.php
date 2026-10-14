<?php
declare(strict_types=1);

namespace Vifee\Application;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\Actor;
use Vifee\Domain\FeaturePolicy;
use Vifee\Domain\Repository\WorkflowRepository;
use Vifee\Domain\ReviewLink;
use Vifee\Domain\WorkflowIssueType;
use Vifee\Domain\WorkflowPriority;
use Vifee\Domain\WorkflowStatus;

final class BootstrapService {
	private const FEATURES = array(
		'comments',
		'replies',
		'priorities',
		'issue_types',
		'fixed_statuses',
		'viewport_screenshot',
		'region_screenshot',
		'image_upload',
		'mentions',
		'custom_workflow',
		'assignees',
		'white_label',
		'reviewer_registration',
		'manager_workflow',
		'manager_moderation',
		'screen_recording',
	);

	public function __construct(
		private readonly FeaturePolicy $policy,
		private readonly WorkflowRepository $workflow
	) {}

	/**
	 * $review_link is the link behind a guest session (see
	 * ReviewAccessService::link_for_session_actor()). When present for a
	 * non-manager the payload gains `rights`/`mode` so the widget can honour
	 * what the shared link allows. Managers keep the exact payload shape they
	 * always had — no rights key, whatever the caller passes.
	 */
	public function build( Actor $actor, string $api_base, string $locale, ?ReviewLink $review_link = null ): array {
		$capabilities = array();
		foreach ( self::FEATURES as $feature ) {
			$enabled = $this->policy->enabled( $feature );
			if ( str_starts_with( $feature, 'manager_' ) && ! $actor->is_manager() ) {
				$enabled = false;
			}
			// Only people with an account and Vifee access mention or get mentioned; a link guest does neither.
			if ( 'mentions' === $feature && ! $actor->is_manager() && ! $actor->is_member() ) {
				$enabled = false;
			}
			$capabilities[ $feature ] = $enabled;
		}

		$data = array(
			'apiBase'      => rtrim( $api_base, '/' ),
			'actor'        => array(
				'identity'    => $actor->identity(),
				'displayName' => $actor->display_name(),
				'isManager'   => $actor->is_manager(),
			),
			'capabilities' => $capabilities,
			'statuses'     => array_map(
				static fn ( WorkflowStatus $status ): array => $status->to_array(),
				$this->workflow->statuses()
			),
			'priorities'   => array_map(
				static fn ( WorkflowPriority $priority ): array => $priority->to_array(),
				$this->workflow->priorities()
			),
			'issueTypes'   => array_map(
				static fn ( WorkflowIssueType $issue_type ): array => $issue_type->to_array(),
				$this->workflow->issue_types()
			),
			'limits'       => array( 'attachmentsPerMessage' => 3 ),
			'locale'       => $locale,
		);
		if ( ! $actor->is_manager() && null !== $review_link ) {
			$data['rights'] = array(
				'view'    => $review_link->allows_view(),
				'comment' => $review_link->allows_comment(),
				// The one page a single-page link covers, so the widget can say
				// so instead of letting the guest compose a pin the server refuses.
				'pageKey' => $review_link->restricts_to_page() ? $review_link->page_key() : null,
			);
			$data['mode']   = $review_link->mode();
		}
		return $data;
	}
}
