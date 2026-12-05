<?php
/**
 * Refuses API calls made from pages of other sites.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Delivery\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Core answers any Origin with credentialed CORS, so a page on a sibling
 * subdomain could use a visitor's cookies against this API (read with them,
 * or start a review session for them). Only pages of this site send an
 * Origin the widget needs; requests without one (same-origin GETs, mail
 * links, webhooks) pass.
 */
final class OriginGuard {
	/**
	 * Hooked on rest_pre_dispatch.
	 *
	 * @param mixed $result Response short-circuited by an earlier filter.
	 * @return mixed
	 */
	public static function check( $result, $server, $request ) {
		if ( null !== $result || ! $request instanceof \WP_REST_Request ) {
			return $result;
		}
		if ( self::allows( $request->get_route(), (string) $request->get_header( 'origin' ), SiteHosts::allowed() ) ) {
			return $result;
		}
		return new \WP_Error( 'vifee_cross_origin', __( 'Requests from other sites are not allowed.', 'vifee-visual-feedback' ), array( 'status' => 403 ) );
	}

	/** @param list<string> $hosts Lower-case host names of this site. */
	public static function allows( string $route, string $origin, array $hosts ): bool {
		// Core matches routes case-insensitively.
		$route = strtolower( $route );
		// The unsubscribe and confirm forms are authorised by their token alone, and a
		// page under Referrer-Policy: no-referrer posts them with "Origin: null".
		if ( ! str_starts_with( $route, '/vifee/v1/' ) || '' === $origin || str_starts_with( $route, '/vifee/v1/notifications/' ) ) {
			return true;
		}
		$host = wp_parse_url( $origin, PHP_URL_HOST );
		return is_string( $host ) && in_array( strtolower( $host ), $hosts, true );
	}
}
