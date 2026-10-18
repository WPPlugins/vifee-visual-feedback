<?php
/**
 * Settings → Access: Client access by role and access levels given to people.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Infrastructure\WordPress;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

final class AccessSettings {
	private const ADMINISTRATOR = 'administrator';

	/** @return list<array{key:string,name:string,client:bool}> */
	public function roles(): array {
		$roles = array();
		foreach ( wp_roles()->roles as $key => $role ) {
			if ( self::ADMINISTRATOR === $key ) {
				continue;
			}
			$roles[] = array(
				'key'    => (string) $key,
				'name'   => translate_user_role( (string) $role['name'] ),
				'client' => array() !== array_filter( array_intersect_key( $role['capabilities'], array_flip( Capabilities::ALL ) ) ),
			);
		}
		return $roles;
	}

	/** @param list<string> $keys */
	public function set_client_roles( array $keys ): void {
		foreach ( array_keys( wp_roles()->roles ) as $key ) {
			$role = get_role( (string) $key );
			if ( self::ADMINISTRATOR === $key || null === $role ) {
				continue;
			}
			$role->remove_cap( Capabilities::MANAGE_FEEDBACK );
			$role->remove_cap( Capabilities::MANAGE_REVIEW_LINKS );
			if ( in_array( $key, $keys, true ) ) {
				$role->add_cap( Capabilities::READ_FEEDBACK );
			} else {
				$role->remove_cap( Capabilities::READ_FEEDBACK );
			}
		}
	}

	/** @return list<array{id:int,name:string,email:string,level:string,viaRole:?string}> */
	public function people(): array {
		$people = array();
		foreach ( get_users(
			array(
				'capability__in' => Capabilities::ALL,
				'orderby'        => 'display_name',
			)
		) as $user ) {
			$level = AccessLevel::of( $user->caps );
			if ( AccessLevel::NONE === $level || self::is_administrator( $user ) ) {
				continue;
			}
			$people[] = array(
				'id'      => (int) $user->ID,
				'name'    => (string) $user->display_name,
				'email'   => (string) $user->user_email,
				'level'   => $level,
				'viaRole' => $this->client_role_of( $user ),
			);
		}
		return $people;
	}

	public function set_level( int $user_id, string $level ): void {
		$user = get_userdata( $user_id );
		// On multisite only members of this site may be given access: any other
		// network user would be added to the site and listed with their email.
		if ( ! $user instanceof \WP_User || self::is_administrator( $user ) || ! in_array( $level, AccessLevel::ALL, true ) || ( is_multisite() && ! is_user_member_of_blog( $user->ID ) ) ) {
			return;
		}
		foreach ( Capabilities::ALL as $cap ) {
			$user->remove_cap( $cap );
		}
		foreach ( AccessLevel::caps( $level ) as $cap ) {
			$user->add_cap( $cap );
		}
	}

	/** @return list<array{id:int,name:string,email:string}> */
	public function search( string $term ): array {
		$found = array();
		foreach ( get_users(
			array(
				'search'         => '*' . $term . '*',
				'search_columns' => array( 'user_login', 'user_email', 'display_name' ),
				'role__not_in'   => array( self::ADMINISTRATOR ),
				'number'         => 20,
				'orderby'        => 'display_name',
			)
		) as $user ) {
			if ( AccessLevel::NONE !== AccessLevel::of( $user->caps ) ) {
				continue;
			}
			$found[] = array(
				'id'    => (int) $user->ID,
				'name'  => (string) $user->display_name,
				'email' => (string) $user->user_email,
			);
		}
		return array_slice( $found, 0, 10 );
	}

	public static function grant_administrator(): void {
		$administrator = get_role( self::ADMINISTRATOR );
		if ( null === $administrator ) {
			return;
		}
		foreach ( Capabilities::ALL as $cap ) {
			$administrator->add_cap( $cap );
		}
	}

	private function client_role_of( \WP_User $user ): ?string {
		foreach ( $this->roles() as $role ) {
			if ( $role['client'] && in_array( $role['key'], $user->roles, true ) ) {
				return $role['name'];
			}
		}
		return null;
	}

	private static function is_administrator( \WP_User $user ): bool {
		return in_array( self::ADMINISTRATOR, $user->roles, true ) || is_super_admin( $user->ID );
	}
}
