<?php
/**
 * Shared `{data, meta, error}` REST response envelope.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Delivery\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Throwable;
use Vifee\Application\AccessDeniedException;
use Vifee\Application\ConflictException;
use Vifee\Application\NotFoundException;
use Vifee\Application\RateLimitException;
use Vifee\Application\UnsupportedEnvironmentException;

/**
 * Every controller in this namespace returns the same envelope shape AND the
 * same exception-to-status mapping.
 *
 * The mapping used to be copied into each controller, carrying only the
 * exceptions that controller happened to throw at the time. That silently
 * turned any newly reachable exception into a generic 500: adding a rate limit
 * to replies, for example, would have answered 500 instead of 429 because
 * ReplyController's private copy had no RateLimitException arm. One table that
 * covers every application exception removes that whole class of regression.
 */
trait EnvelopeResponse {
	/** @param array<string, mixed> $meta */
	private function success( mixed $data, int $status = 200, array $meta = array() ): \WP_REST_Response {
		return new \WP_REST_Response(
			array(
				'data'  => $data,
				'meta'  => $meta,
				'error' => null,
			),
			$status
		);
	}

	/** @param array<string, mixed> $meta */
	private function error( string $code, string $message, int $status, array $meta = array() ): \WP_REST_Response {
		return new \WP_REST_Response(
			array(
				'data'  => null,
				'meta'  => $meta,
				'error' => array(
					'code'    => $code,
					'message' => $message,
				),
			),
			$status
		);
	}

	/**
	 * Maps a thrown error onto the envelope's error response.
	 *
	 * Only deliberate application exceptions may carry their own message to the
	 * client; every one of them is a static literal or an `__()` translation,
	 * never request-derived. Anything else — a DB failure, a cipher error, a
	 * TypeError — collapses into a generic 500 so an internal message can never
	 * leak through this seam.
	 */
	private function mapped_error( Throwable $error ): \WP_REST_Response {
		return match ( true ) {
			$error instanceof RateLimitException => $this->error( 'rate_limited', $error->getMessage(), 429 ),
			$error instanceof ConflictException => $this->error( 'conflict', $error->getMessage(), 409 ),
			$error instanceof NotFoundException => $this->error( 'not_found', $error->getMessage(), 404 ),
			$error instanceof AccessDeniedException => $this->error( 'forbidden', $error->getMessage(), 403 ),
			$error instanceof UnsupportedEnvironmentException => $this->error( 'unsupported_environment', $error->getMessage(), 501 ),
			$error instanceof \InvalidArgumentException => $this->error( 'invalid_request', $error->getMessage(), 400 ),
			default => $this->error( 'server_error', __( 'The request could not be completed.', 'vifee-visual-feedback' ), 500 ),
		};
	}
}
