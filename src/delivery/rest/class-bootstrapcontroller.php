<?php
declare(strict_types=1);

namespace Vifee\Delivery\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Application\BootstrapService;
use Vifee\Application\ReviewAccessService;
use Vifee\Application\ScreenshotPrivacy;
use Vifee\Application\WidgetLanguage;
use Vifee\Infrastructure\WordPress\RequestActorResolver;

final class BootstrapController {
	use EnvelopeResponse;

	public function __construct(
		private readonly BootstrapService $service,
		private readonly RequestActorResolver $actors,
		private readonly ReviewAccessService $review_access
	) {}
	public function register(): void {
		register_rest_route(
			'vifee/v1',
			'/bootstrap',
			array(
				'methods'             => \WP_REST_Server::READABLE,
				'permission_callback' => array( $this, 'allowed' ),
				'callback'            => array( $this, 'get' ),
			)
		);
	}
	public function allowed( \WP_REST_Request $request ): bool {
		return null !== $this->actors->resolve( $request ); }
	public function get( \WP_REST_Request $request ): \WP_REST_Response {
		$actor = $this->actors->resolve( $request );
		// Guests take rights/mode from the link their session was resolved against
		// (already loaded during resolution, no second query); managers pass no link.
		$link            = null !== $actor && ! $actor->is_wp_user()
			? $this->review_access->link_for_session_actor( $actor )
			: null;
		$data            = $this->service->build( $actor, rest_url( 'vifee/v1' ), WidgetLanguage::locale( \Closure::fromCallable( 'get_option' ), determine_locale() ), $link );
		$data['privacy'] = ScreenshotPrivacy::read( \Closure::fromCallable( 'get_option' ) );

		/**
		 * Filters the widget bootstrap payload.
		 *
		 * Add-ons inject their own configuration here — custom workflow labels,
		 * branding tokens, mention candidates. Capabilities are not set here;
		 * they come from `vifee_feature_policy` so the same decision also guards
		 * the server-side services.
		 *
		 * @param array<string,mixed> $data  Bootstrap payload.
		 * @param Actor|null          $actor Actor the payload is built for.
		 * @param ReviewLink|null     $link  The review link behind a guest session, null otherwise.
		 */
		$data = apply_filters( 'vifee_bootstrap_data', $data, $actor, $link );
		if ( null !== $actor && $actor->is_wp_user() ) {
			$data['restNonce'] = wp_create_nonce( 'wp_rest' ); }
		return $this->success( $data );
	}
}
