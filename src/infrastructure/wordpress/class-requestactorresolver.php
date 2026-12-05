<?php
declare(strict_types=1);

namespace Vifee\Infrastructure\WordPress;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Application\ReviewAccessService;
use Vifee\Domain\Actor;

final class RequestActorResolver {
	public const COOKIE      = 'vifee_review_session';
	public const CSRF_COOKIE = 'vifee_review_csrf';

	/**
	 * Sites of a network in subdirectories share one cookie path, so each
	 * site's guest session needs its own cookie names.
	 */
	public static function cookie_name( string $base = self::COOKIE ): string {
		return is_multisite() ? $base . '_' . get_current_blog_id() : $base;
	}

	/** @var \WeakMap<string> Per-request memoization (see resolve()). */
	private \WeakMap $cache;

	public function __construct( private readonly ReviewAccessService $review_access ) {
		$this->cache = new \WeakMap();
	}

	public function resolve( \WP_REST_Request $request, bool $mutation = false ): ?Actor {
		// Every route calls resolve() twice (permission_callback + callback).
		// WeakMap (NOT spl_object_id, whose values are recycled after GC)
		// keys entries to the live request object only.
		$slot  = $mutation ? 'mutate' : 'read';
		$entry = $this->cache[ $request ] ?? null;
		if ( $entry instanceof \stdClass && isset( $entry->$slot ) ) {
			return $entry->$slot;
		}
		$actor                   = $this->do_resolve( $request, $mutation );
		$entry                 ??= new \stdClass();
		$entry->$slot            = $actor;
		$this->cache[ $request ] = $entry;
		return $actor;
	}

	/**
	 * Being logged into WordPress is not by itself a right to touch feedback:
	 * a subscriber on a site with open registration is not a reviewer. Only
	 * `manage_vifee_feedback` or `read_vifee_feedback` grants access on the account alone; everyone
	 * else — logged in or not — needs a review-link session, which is the only
	 * way the product ever hands out reviewer rights.
	 */
	private function do_resolve( \WP_REST_Request $request, bool $mutation ): ?Actor {
		$user = is_user_logged_in() ? wp_get_current_user() : null;
		if ( $user instanceof \WP_User && user_can( $user, Capabilities::MANAGE_FEEDBACK ) ) {
			if ( $mutation && self::is_cookie_authenticated() && ! wp_verify_nonce( (string) $request->get_header( 'X-WP-Nonce' ), 'wp_rest' ) ) {
				return null; }
			return Actor::for_wp_user( (int) $user->ID, (string) $user->display_name, true );
		}
		if ( $user instanceof \WP_User && user_can( $user, Capabilities::READ_FEEDBACK ) ) {
			if ( $mutation && self::is_cookie_authenticated() && ! wp_verify_nonce( (string) $request->get_header( 'X-WP-Nonce' ), 'wp_rest' ) ) {
				return null; }
			return Actor::for_wp_user( (int) $user->ID, (string) $user->display_name, false, true );
		}

		$secret = $this->cookie_secret();
		if ( '' === $secret ) {
			return null; }
		// Reads too: the cookie alone also rides along on requests from
		// same-site sibling hosts and on <script> (JSONP) loads, and neither
		// can send this header.
		if ( ! $this->review_access->validate_csrf( $secret, (string) $request->get_header( 'X-Vifee-CSRF' ) ) ) {
			return null; }
		return $this->review_access->resolve_session( $secret );
	}

	/** Application passwords and other non-cookie REST auth carry no nonce, and core requires none from them. */
	private static function is_cookie_authenticated(): bool {
		return defined( 'LOGGED_IN_COOKIE' ) && isset( $_COOKIE[ LOGGED_IN_COOKIE ] );
	}

	public function guest_csrf_token(): ?string {
		$secret = $this->cookie_secret();
		$csrf   = isset( $_COOKIE[ self::cookie_name( self::CSRF_COOKIE ) ] ) ? sanitize_text_field( wp_unslash( $_COOKIE[ self::cookie_name( self::CSRF_COOKIE ) ] ) ) : '';
		return '' !== $secret && '' !== $csrf && $this->review_access->validate_csrf( $secret, $csrf ) ? $csrf : null;
	}

	/**
	 * The secret is an opaque random token that only ever feeds hash_hmac() and
	 * hash_equals(). sanitize_text_field() would corrupt a future binary-ish
	 * format for zero security gain, so the value is length-capped and stripped
	 * of control characters instead.
	 */
	private function cookie_secret(): string {
		$name = self::cookie_name();
		if ( ! isset( $_COOKIE[ $name ] ) || ! is_string( $_COOKIE[ $name ] ) ) {
			return ''; }
		// A sibling subdomain can plant a second cookie of this name and PHP
		// keeps only one of the two: trust neither.
		$header = isset( $_SERVER['HTTP_COOKIE'] ) ? (string) $_SERVER['HTTP_COOKIE'] : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- only counted, never used.
		// PHP also reads "vifee.review.session" and "vifee review session" as this name.
		if ( 1 < preg_match_all( '/(?:^|;)\s*' . str_replace( '_', '[_. ]', $name ) . '=/', $header ) ) {
			return ''; }
		// phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- deliberately not sanitize_text_field()ed (see above); control characters are removed outright on the next line.
		$secret = preg_replace( '/[\x00-\x1F\x7F]/', '', trim( wp_unslash( $_COOKIE[ $name ] ) ) );
		return null === $secret || '' === $secret || strlen( $secret ) > 512 ? '' : $secret;
	}
}
