<?php
declare(strict_types=1);

namespace Vifee\Application;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Domain\FeaturePolicy;

final class FreeFeaturePolicy implements FeaturePolicy {
	private const ENABLED = array(
		'viewport_screenshot',
		'region_screenshot',
		'image_upload',
		'assignees',
		'comments',
		'replies',
		'priorities',
		'issue_types',
		'fixed_statuses',
		'manager_workflow',
		'manager_moderation',
	);

	public function enabled( string $feature ): bool {
		return in_array( $feature, self::ENABLED, true );
	}
}
