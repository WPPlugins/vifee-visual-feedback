<?php
declare(strict_types=1);

namespace Vifee\Infrastructure\WordPress;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Application\ReviewAccessService;
use Vifee\Domain\ReviewLink;
use Vifee\Domain\UtcTimestamp;

final class FrontendLoader {
	private bool $resolved  = false;
	private ?array $runtime = null;

	public function __construct(
		private readonly ReviewAccessService $review_access,
		private readonly RequestActorResolver $actors
	) {}

	public function enqueue(): void {
		$runtime = $this->runtime();
		$asset   = VIFEE_PATH . 'build/widget/vifee-widget.js';
		if ( null === $runtime || ! is_readable( $asset ) ) {
			return;
		}
		// The widget bundle forwards __()/sprintf() calls to the global `wp.i18n`
		// (see src/adapters/wordpress/wp-i18n.ts in the vifee-visual-feedback-widget
		// repository) instead of bundling its own copy of @wordpress/i18n, so that
		// runtime needs to be on the page before the module executes.
		wp_enqueue_script( 'wp-i18n' );
		wp_enqueue_script_module(
			'vifee-widget',
			VIFEE_URL . 'build/widget/vifee-widget.js',
			array(),
			(string) filemtime( $asset )
		);
		// Best-effort: wp_set_script_translations() targets classic script handles;
		// WordPress core's support for translating script *modules* is still
		// evolving. Calling it is harmless when unsupported and picks up
		// translations automatically once core adds module support.
		wp_set_script_translations( 'vifee-widget', 'vifee-visual-feedback', VIFEE_PATH . 'languages' );

		/**
		 * Filters extra ES modules loaded alongside the widget.
		 *
		 * Each entry is `handle => array( 'src' => string, 'version' => string )`.
		 * Modules are registered with a dependency on `vifee-widget`, so they run
		 * after the core module has published `window.vifee.registerExtension`.
		 *
		 * @param array<string,array{src:string,version:string}> $modules
		 */
		$modules = apply_filters( 'vifee_widget_modules', array() );
		foreach ( is_array( $modules ) ? $modules : array() as $handle => $module ) {
			if ( ! is_string( $handle ) || ! is_array( $module ) || ! isset( $module['src'] ) ) {
				continue;
			}
			wp_enqueue_script_module(
				$handle,
				(string) $module['src'],
				array( 'vifee-widget' ),
				isset( $module['version'] ) ? (string) $module['version'] : VIFEE_VERSION
			);
		}
	}

	/**
	 * Hooked on send_headers: by wp_head the headers are already out. A page
	 * that mounts the widget carries a token for this one visitor, so it must
	 * not be cached or framed by another site, and a review token in its URL
	 * must not leave through the Referer header.
	 */
	public function send_headers(): void {
		$runtime = $this->runtime();
		if ( null === $runtime ) {
			return;
		}
		nocache_headers();
		header( 'X-Frame-Options: SAMEORIGIN' );
		header( "Content-Security-Policy: frame-ancestors 'self'" );
		if ( isset( $runtime['activationToken'] ) ) {
			header( 'Referrer-Policy: no-referrer' );
		}
	}

	public function print_runtime(): void {
		$runtime = $this->runtime();
		if ( null === $runtime ) {
			return;
		}
		$branding = Branding::current();
		if ( ! $branding->is_default() ) {
			$runtime['branding'] = array(
				'name'   => $branding->name(),
				'tokens' => $branding->tokens( 'vifee' ),
			);
		}
		// The runtime payload embeds a CSRF token or activation token specific to
		// this one visitor. A full-page cache plugin (WP Rocket, LiteSpeed,
		// Batcache, ...) that ignored the `vifee_review_session` cookie could
		// otherwise cache one guest's token into a page served to every visitor.
		if ( ! isset( $runtime['restNonce'] ) ) {
			if ( ! defined( 'DONOTCACHEPAGE' ) ) {
				define( 'DONOTCACHEPAGE', true ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedConstantFound -- the fixed, unprefixed name every caching plugin (WP Rocket, W3TC, LiteSpeed, Batcache…) looks for; prefixing it would silently defeat the guard.
			}
		}
		wp_print_inline_script_tag(
			wp_json_encode( $runtime, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT ),
			array(
				'id'   => 'vifee-runtime-config',
				'type' => 'application/json',
			)
		);
	}

	private function runtime(): ?array {
		if ( $this->resolved ) {
			return $this->runtime;
		}
		$this->resolved = true;
		$request        = new \WP_REST_Request( 'GET', '/vifee/v1/bootstrap' );
		// A page load carries no header; the guest's own CSRF cookie stands in
		// for the one the widget sends with every request.
		$csrf = $this->actors->guest_csrf_token();
		if ( null !== $csrf ) {
			$request->set_header( 'X-Vifee-CSRF', $csrf );
		}
		$actor = $this->actors->resolve( $request );
		if ( null !== $actor ) {
			// Keyed off the actor, not the login state: a manager authenticates
			// with a REST nonce, a review-link guest with their session CSRF
			// token — and a guest may well be logged in as some unrelated
			// WordPress user at the same time.
			if ( ! $actor->is_wp_user() ) {
				// A guest session resolved against a clean-mode link must never
				// reach the page: no widget module, no runtime, nothing to hang a
				// script tag on. View/comment links load normally.
				$link = $this->review_access->link_for_session_actor( $actor );
				if ( null !== $link && 'clean' === $link->mode() ) {
					return null;
				}
			}
			$this->runtime = array(
				'apiBase' => untrailingslashit( rest_url( 'vifee/v1' ) ),
			);
			if ( $actor->is_wp_user() ) {
				$this->runtime['restNonce'] = wp_create_nonce( 'wp_rest' );
				// Core's own nonce refresh (the one wp.apiFetch uses): a page
				// left open past the nonce lifetime keeps working.
				$this->runtime['nonceEndpoint'] = admin_url( 'admin-ajax.php?action=rest-nonce' );
			} else {
				$csrf = $this->actors->guest_csrf_token();
				if ( null === $csrf ) {
					return null;
				}
				$this->runtime['csrfToken'] = $csrf;
			}
			return $this->runtime;
		}

		$token = $this->activation_token();
		if ( null !== $token ) {
			// Looked up whatever its state: an expired or revoked clean-mode
			// link must keep the page bare too.
			$this->runtime = self::activation_runtime(
				untrailingslashit( rest_url( 'vifee/v1' ) ),
				$token,
				$this->review_access->known_link_for_token( $token ),
				( new WpClock() )->now()
			);
		}
		return $this->runtime;
	}

	/**
	 * Runtime for a visitor holding a review token. A token that no longer
	 * activates still mounts the widget, flagged, so the visitor learns the
	 * link is dead instead of seeing nothing; a clean-mode link never mounts it.
	 */
	public static function activation_runtime( string $api_base, string $token, ?ReviewLink $link, UtcTimestamp $now ): ?array {
		if ( null !== $link && 'clean' === $link->mode() ) {
			return null;
		}
		$runtime = array(
			'apiBase'         => $api_base,
			'activationToken' => $token,
		);
		if ( null === $link || ! $link->is_active( $now ) ) {
			$runtime['reviewLinkValid'] = false;
		}
		return $runtime;
	}

	private function activation_token(): ?string {
		$request_uri = isset( $_SERVER['REQUEST_URI'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REQUEST_URI'] ) ) : '';
		$query       = wp_parse_url( $request_uri, PHP_URL_QUERY );
		if ( ! is_string( $query ) || '' === $query ) {
			return null;
		}
		$parameters = array();
		wp_parse_str( $query, $parameters );
		$token = isset( $parameters['vifee_token'] ) ? sanitize_text_field( $parameters['vifee_token'] ) : '';
		return 32 <= strlen( $token ) && 200 >= strlen( $token ) ? $token : null;
	}
}
