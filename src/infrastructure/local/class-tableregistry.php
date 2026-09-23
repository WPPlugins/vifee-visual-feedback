<?php
/**
 * Local database table names.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Infrastructure\Local;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

final class TableRegistry {

	/**
	 * Return all plugin table names.
	 *
	 * @return array<string, string>
	 */
	public function all( string $prefix ): array {
		$base = $prefix . 'vifee_';

		return array(
			'feedback'     => $base . 'feedback',
			'replies'      => $base . 'replies',
			'reviewers'    => $base . 'reviewers',
			'review_links' => $base . 'review_links',
			'sessions'     => $base . 'sessions',
			'attachments'  => $base . 'attachments',
			'activity'     => $base . 'activity',
		);
	}
}
