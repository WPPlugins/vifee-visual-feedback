<?php
declare(strict_types=1);

namespace Vifee\Application;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\Actor;
use Vifee\Domain\Feedback;
use Vifee\Domain\FeedbackChanges;
use Vifee\Domain\Repository\WorkflowRepository;

final class FeedbackAuthorization {
	public function assert_can_create( Actor $actor ): void {
		if ( '' === $actor->identity() ) {
			throw new AccessDeniedException( __( 'Authentication is required.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
	}

	public function assert_can_update( Actor $actor, Feedback $feedback, FeedbackChanges $changes ): void {
		if ( $actor->is_manager() ) {
			return;
		}
		if ( $changes->changes_status() && WorkflowRepository::ARCHIVED_STATUS === $changes->status() ) {
			throw new AccessDeniedException( __( 'Only the team can archive feedback.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		$own         = $actor->identity() === $feedback->author_identity();
		$status_only = null === $changes->content() && null === $changes->priority() && null === $changes->issue_type();
		if ( $changes->changes_assignment() || ( $changes->changes_status() && ! $actor->is_member() ) || ( ! $own && ! ( $actor->is_member() && $status_only ) ) ) {
			throw new AccessDeniedException( __( 'Feedback cannot be updated by this actor.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
	}

	public function assert_can_delete( Actor $actor, Feedback $feedback ): void {
		if ( ! $actor->is_manager() && $actor->identity() !== $feedback->author_identity() ) {
			throw new AccessDeniedException( __( 'Feedback cannot be deleted by this actor.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
	}
}
