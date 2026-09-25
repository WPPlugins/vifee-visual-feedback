<?php
/**
 * Manager feedback detail endpoint.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Delivery\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Throwable;
use Vifee\Application\AdminFeedbackDetailQuery;
use Vifee\Domain\Actor;
use Vifee\Domain\Uuid;
use Vifee\Infrastructure\WordPress\Capabilities;

final class AdminFeedbackDetailController {
	use EnvelopeResponse;
	use ManagerPermission;

	public function __construct(
		private readonly AdminFeedbackDetailQuery $query,
		private readonly FeedbackPresenter $feedback_presenter,
		private readonly ReplyPresenter $reply_presenter,
		private readonly AttachmentPresenter $attachment_presenter
	) {}

	public function register(): void {
		register_rest_route(
			'vifee/v1',
			'/admin/feedback/(?P<uuid>[0-9a-f-]{36})',
			array(
				'methods'             => \WP_REST_Server::READABLE,
				'permission_callback' => array( $this, 'can_read_board' ),
				'callback'            => array( $this, 'detail' ),
			)
		);
	}

	public function detail( \WP_REST_Request $request ): \WP_REST_Response {
		try {
			$result = $this->query->execute( Uuid::from_string( (string) $request['uuid'] ) );
			$user   = wp_get_current_user();
			$triage = current_user_can( Capabilities::MANAGE_FEEDBACK );
			$actor  = Actor::for_wp_user( (int) $user->ID, (string) $user->display_name, $triage, true );
			$events = $triage ? $result['activity'] : array_values( array_filter( $result['activity'], static fn ( array $entry ): bool => ! in_array( $entry['eventType'] ?? '', array( 'assignee_changed', 'due_date_changed' ), true ) ) );
			$uuid   = $result['feedback']->uuid()->value();
			return $this->success(
				array(
					'feedback'    => $this->feedback_presenter->present( $result['feedback'], $actor ),
					'replies'     => array_map( fn ( $reply ): array => $this->reply_presenter->present( $reply, $actor ), $result['replies'] ),
					'attachments' => array_map( fn ( $attachment ): array => $this->attachment_presenter->present( $attachment ), $result['attachments'] ),
					'activity'    => $events,
					'openUrl'     => add_query_arg( 'vifee_feedback', $uuid, $result['feedback']->page()->canonical_url() ),
				)
			);
		} catch ( Throwable $error ) {
			return $this->mapped_error( $error );
		}
	}
}
