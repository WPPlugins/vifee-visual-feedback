<?php
declare(strict_types=1);

namespace Vifee\Delivery\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Infrastructure\WordPress\Capabilities;

/**
 * Parses the manager-only assignee/dueDate fields of a feedback PATCH body.
 * Split out of FeedbackController::update() (review doc §2.4) so the
 * triage-field rules — who may touch them, what a bare 0/'' clears, how a
 * calendar day becomes a UTC deadline — can be read and tested on their own.
 * Key PRESENCE (not value) expresses intent: only managers may touch these
 * fields at all, so a reviewer's `{assignee: 0}` is a 403, not a silent no-op.
 */
final class FeedbackAssignmentInput {
	private function __construct(
		public readonly ?int $assignee,
		public readonly bool $clear_assignee,
		public readonly ?string $due_date_utc,
		public readonly bool $clear_due_date
	) {}

	/**
	 * @param array<string, mixed> $body
	 * @throws FeedbackFieldException When a field is forbidden or invalid.
	 */
	public static function parse( array $body, bool $can_manage_fields ): self {
		$assignee_requested = array_key_exists( 'assignee', $body );
		$due_requested      = array_key_exists( 'dueDate', $body );
		if ( ( $assignee_requested || $due_requested ) && ! $can_manage_fields ) {
			throw new FeedbackFieldException(
				'vifee_forbidden_field',
				__( 'Only managers can change assignment or due date.', 'vifee-visual-feedback' ), // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
				403
			);
		}

		$assignee       = null;
		$clear_assignee = false;
		if ( $assignee_requested ) {
			$raw = (int) ( $body['assignee'] ?? 0 );
			if ( $raw > 0 ) {
				$user = get_user_by( 'id', $raw );
				if ( ! $user || ! user_can( $user, Capabilities::MANAGE_FEEDBACK ) ) {
					throw new FeedbackFieldException( 'vifee_invalid_assignee', __( 'Assignee must be a manager.', 'vifee-visual-feedback' ), 422 ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
				}
				$assignee = $raw;
			} else {
				$clear_assignee = true;
			}
		}

		$due       = null;
		$clear_due = false;
		if ( $due_requested ) {
			$raw_due = (string) ( $body['dueDate'] ?? '' );
			if ( '' === $raw_due ) {
				$clear_due = true;
			} elseif ( preg_match( '/^(\d{4})-(\d{2})-(\d{2})$/', $raw_due, $ymd ) && checkdate( (int) $ymd[2], (int) $ymd[3], (int) $ymd[1] ) ) {
				// A due date has no wall-clock time of its own; it is stored as
				// the END of the manager's calendar day in site time (23:59:59)
				// converted to UTC, so overdue comparisons never depend on hours.
				$boundary = \DateTimeImmutable::createFromFormat( '!Y-m-d H:i:s', $raw_due . ' 23:59:59', wp_timezone() );
				$due      = false === $boundary ? null : $boundary->setTimezone( new \DateTimeZone( 'UTC' ) )->format( 'Y-m-d H:i:s' );
				if ( null === $due ) {
					throw new FeedbackFieldException( 'vifee_invalid_due_date', __( 'Invalid due date.', 'vifee-visual-feedback' ), 422 ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
				}
			} else {
				throw new FeedbackFieldException( 'vifee_invalid_due_date', __( 'Invalid due date.', 'vifee-visual-feedback' ), 422 ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
			}
		}

		return new self( $assignee, $clear_assignee, $due, $clear_due );
	}
}
