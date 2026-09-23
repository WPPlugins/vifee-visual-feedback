<?php
declare(strict_types=1);

namespace Vifee\Delivery\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use RuntimeException;

/**
 * A single invalid/forbidden field in a feedback PATCH body. Carries its own
 * REST error code and HTTP status because these predate — and use codes that
 * fall outside — the shared exception-to-status table in EnvelopeResponse
 * (403 vifee_forbidden_field, 422 vifee_invalid_assignee/vifee_invalid_due_date).
 */
final class FeedbackFieldException extends RuntimeException {
	public function __construct(
		private readonly string $error_code,
		string $message,
		private readonly int $http_status
	) {
		parent::__construct( $message );
	}

	public function error_code(): string {
		return $this->error_code;
	}

	public function http_status(): int {
		return $this->http_status;
	}
}
