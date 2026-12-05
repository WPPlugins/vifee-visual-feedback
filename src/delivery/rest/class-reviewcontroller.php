<?php
declare(strict_types=1);

namespace Vifee\Delivery\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Throwable;
use Vifee\Application\AccessDeniedException;
use Vifee\Application\RateLimitException;
use Vifee\Application\ReviewAccessService;
use Vifee\Infrastructure\WordPress\RequestActorResolver;

final class ReviewController {
	use EnvelopeResponse;

	public function __construct(
		private readonly ReviewAccessService $service,
		private readonly RouteSchemas $schemas
	) {}

	public function register(): void {
		register_rest_route(
			'vifee/v1',
			'/review/activate',
			array(
				'methods'             => \WP_REST_Server::CREATABLE,
				'permission_callback' => '__return_true',
				'callback'            => array( $this, 'activate' ),
			)
		);
	}

	public function activate( \WP_REST_Request $request ): \WP_REST_Response {
		try {
			$body    = $this->schemas->activate_review();
			$payload = $request->get_json_params();
			$valid   = rest_validate_value_from_schema( $payload, $body, 'body' );
			if ( is_wp_error( $valid ) ) {
				return $this->error( 'invalid_request', $valid->get_error_message(), 400 ); }
			$email       = sanitize_email( (string) ( $payload['email'] ?? '' ) );
			$raw_address = isset( $_SERVER['REMOTE_ADDR'] ) ? wp_unslash( $_SERVER['REMOTE_ADDR'] ) : 'unknown'; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- sanitized by the consuming code paths; kept raw so the filter below can see the original value.
			// Behind a reverse proxy/CDN every visitor shares one REMOTE_ADDR,
			// which would make the whole site share a single activation
			// bucket. Hosts that terminate TLS in front of WordPress should
			// map the real client IP here — trusting X-Forwarded-For blindly
			// would be spoofable, so this is an explicit opt-in filter.
			$remote_address = (string) apply_filters(
				'vifee_activation_rate_key',
				is_string( $raw_address ) && '' !== $raw_address ? sanitize_text_field( $raw_address ) : 'unknown'
			);
			if ( '' === $remote_address ) {
				$remote_address = 'unknown';
			}
			$activated = $this->service->activate( $payload['token'], $payload['name'], '' === $email ? null : $email, $remote_address );
			// Cookie lifetime never outlives the server-side session: a
			// shorter session would otherwise keep presenting an already-dead
			// secret to every request.
			$cookie_expires = min( time() + 30 * DAY_IN_SECONDS, $activated->session()->expires_at()->timestamp() );
			setcookie(
				RequestActorResolver::cookie_name(),
				$activated->plain_secret(),
				array(
					'expires'  => $cookie_expires,
					'path'     => defined( 'COOKIEPATH' ) && '' !== COOKIEPATH ? COOKIEPATH : '/',
					'secure'   => is_ssl(),
					'httponly' => true,
					'samesite' => 'Lax',
				)
			);
			setcookie(
				RequestActorResolver::cookie_name( RequestActorResolver::CSRF_COOKIE ),
				$activated->plain_csrf(),
				array(
					'expires'  => $cookie_expires,
					'path'     => defined( 'COOKIEPATH' ) && '' !== COOKIEPATH ? COOKIEPATH : '/',
					'secure'   => is_ssl(),
					'httponly' => false,
					'samesite' => 'Lax',
				)
			);
			return $this->success(
				array(
					'actor'     => array(
						'identity'    => $activated->actor()->identity(),
						'displayName' => $activated->actor()->display_name(),
					),
					'csrfToken' => $activated->plain_csrf(),
				),
				201
			);
		} catch ( RateLimitException $error ) {
			return $this->error( 'rate_limited', __( 'Too many attempts. Try again later.', 'vifee-visual-feedback' ), 429 );
		} catch ( AccessDeniedException $error ) {
			return $this->error( 'invalid_review_link', __( 'This review link is invalid or expired.', 'vifee-visual-feedback' ), 403 );
		} catch ( Throwable $error ) {
			return $this->mapped_error( $error );
		}
	}
}
