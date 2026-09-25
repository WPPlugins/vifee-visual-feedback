<?php
/**
 * Access levels given to people on Settings → Access.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Infrastructure\WordPress;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

final class AccessLevel {
	public const NONE    = 'none';
	public const CLIENT  = 'client';
	public const TEAM    = 'team';
	public const MANAGER = 'manager';
	public const ALL     = array( self::NONE, self::CLIENT, self::TEAM, self::MANAGER );

	/** @return list<string> */
	public static function caps( string $level ): array {
		return match ( $level ) {
			self::CLIENT  => array( Capabilities::READ_FEEDBACK ),
			self::TEAM    => array( Capabilities::READ_FEEDBACK, Capabilities::MANAGE_FEEDBACK ),
			self::MANAGER => Capabilities::ALL,
			default       => array(),
		};
	}

	/** @param array<string,bool> $caps An account's own caps (`WP_User::$caps`), roles excluded. */
	public static function of( array $caps ): string {
		if ( ! empty( $caps[ Capabilities::MANAGE_REVIEW_LINKS ] ) ) {
			return self::MANAGER;
		}
		if ( ! empty( $caps[ Capabilities::MANAGE_FEEDBACK ] ) ) {
			return self::TEAM;
		}
		return empty( $caps[ Capabilities::READ_FEEDBACK ] ) ? self::NONE : self::CLIENT;
	}
}
