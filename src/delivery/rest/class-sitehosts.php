<?php
/**
 * The hosts feedback may be left on.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Delivery\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * A feedback page becomes the team's "Open pin on the page" link, so the API
 * accepts only pages of this site and the admin links only those.
 */
final class SiteHosts {
	/** @return list<string> Lower-case host names. */
	public static function allowed(): array {
		/**
		 * Filters the hosts feedback may be left on: the site's own host by
		 * default; add staging or mapped domains that serve the same site.
		 *
		 * @param list<string> $hosts Lower-case host names.
		 */
		$hosts = (array) apply_filters( 'vifee_allowed_page_hosts', array( (string) wp_parse_url( home_url(), PHP_URL_HOST ) ) );
		return array_values( array_filter( array_map( static fn ( $host ): string => is_string( $host ) ? strtolower( $host ) : '', $hosts ) ) );
	}
}
