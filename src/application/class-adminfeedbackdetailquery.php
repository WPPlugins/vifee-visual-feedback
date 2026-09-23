<?php
/**
 * Manager feedback detail query.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Application;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\Repository\AdminActivityQueryRepository;
use Vifee\Domain\Repository\AttachmentRepository;
use Vifee\Domain\Repository\FeedbackRepository;
use Vifee\Domain\Repository\ReplyRepository;
use Vifee\Domain\Uuid;

final class AdminFeedbackDetailQuery {
	public function __construct(
		private readonly FeedbackRepository $feedback,
		private readonly ReplyRepository $replies,
		private readonly AttachmentRepository $attachments,
		private readonly AdminActivityQueryRepository $activity
	) {}

	/** @return array<string, mixed> */
	public function execute( Uuid $uuid ): array {
		$feedback = $this->feedback->find( $uuid );
		if ( null === $feedback ) {
			throw new NotFoundException( __( 'Feedback does not exist.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		return array(
			'feedback'    => $feedback,
			'replies'     => $this->replies->list_for_feedback( $uuid ),
			'attachments' => $this->attachments->list_for_feedback( $uuid ),
			'activity'    => $this->activity->list_for_feedback( $uuid ),
		);
	}
}
