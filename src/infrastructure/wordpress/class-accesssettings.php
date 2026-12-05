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

	public const LOCKED_NOTIFIED_OPTION = 'vifee_owners_locked_notified';

	/** @var array<int,AdministratorAccess> Per site, for one request. */
	private static array $administrator_access = array();

	public static function administrator_access(): AdministratorAccess {
		$site = get_current_blog_id();
		if ( ! isset( self::$administrator_access[ $site ] ) ) {
			$stored                              = get_option( AdministratorAccess::OPTION, array() );
			self::$administrator_access[ $site ] = new AdministratorAccess( is_array( $stored ) ? $stored : array(), self::administrator_ids(), RecoveryMode::on() );
		}
		return self::$administrator_access[ $site ];
	}

	/** Hooked to role changes, user deletion and the option's deletion. */
	public static function forget(): void {
		self::$administrator_access = array();
	}

	/**
	 * `user_has_cap`: Vifee capabilities of administrators and `administer_vifee`
	 * come from AdministratorAccess, whatever their roles or own caps say.
	 *
	 * @param array<string,bool> $allcaps
	 * @param list<string>       $caps
	 * @param array<mixed>       $args
	 * @return array<string,bool>
	 */
	public static function filter_caps( array $allcaps, array $caps, array $args, $user ): array {
		if ( ! $user instanceof \WP_User || array() === array_intersect( $caps, array( ...Capabilities::ALL, Capabilities::ADMINISTER ) ) ) {
			return $allcaps;
		}
		// Everyone else on the site: the same answer AdministratorAccess gives a
		// non-administrator, without loading the administrators for it.
		if ( empty( $allcaps['manage_options'] ) && ! in_array( self::ADMINISTRATOR, (array) $user->roles, true ) ) {
			return array_merge( $allcaps, array( Capabilities::ADMINISTER => false ) );
		}
		return array_merge( $allcaps, self::administrator_access()->caps( (int) $user->ID, ! empty( $allcaps['manage_options'] ) ) );
	}

	/**
	 * Hooked after role changes and user deletion: when no saved owner is an
	 * administrator any more, Vifee has no owner. Tell the saved owners (or the
	 * site's admin address) once, so a role change nobody expected is noticed.
	 */
	public static function warn_when_locked(): void {
		self::forget();
		$access = self::administrator_access();
		if ( ! $access->locked() ) {
			if ( false !== get_option( self::LOCKED_NOTIFIED_OPTION ) ) {
				delete_option( self::LOCKED_NOTIFIED_OPTION );
			}
			return;
		}
		if ( ! add_option( self::LOCKED_NOTIFIED_OPTION, time(), '', false ) ) {
			return;
		}
		$to = array();
		foreach ( $access->saved_owners() as $owner_id ) {
			$owner = get_userdata( $owner_id );
			if ( $owner instanceof \WP_User && is_email( $owner->user_email ) ) {
				$to[] = $owner->user_email;
			}
		}
		if ( array() === $to ) {
			$to[] = (string) get_option( 'admin_email' );
		}
		$site = wp_specialchars_decode( (string) get_bloginfo( 'name' ), ENT_QUOTES );
		wp_mail(
			$to,
			/* translators: %s: site name. */
			sprintf( __( '[%s] Vifee has no owner now', 'vifee-visual-feedback' ), $site ),
			sprintf(
				/* translators: 1: site address, 2: date and time. */
				__( "None of the Vifee owners at %1\$s is an administrator any more (changed on %2\$s), so nobody has full access to Vifee: settings, access and export are locked.\n\nIf you did not expect this, check who changed the roles in Users. To choose owners again, add define( 'VIFEE_RECOVERY', true ); to wp-config.php, pick the owners on Vifee → Settings → Access, then remove the line.", 'vifee-visual-feedback' ),
				home_url( '/' ),
				wp_date( (string) get_option( 'date_format' ) . ' ' . (string) get_option( 'time_format' ) )
			)
		);
	}

	/** The first activation makes the administrator who ran it the owner. */
	public static function seed_owner( int $user_id ): void {
		if ( false !== get_option( AdministratorAccess::OPTION ) || ! in_array( $user_id, self::administrator_ids(), true ) ) {
			return;
		}
		update_option( AdministratorAccess::OPTION, AdministratorAccess::seed( $user_id ), false );
		self::forget();
	}

	/** @return array{owners:bool,recovery:bool,default:string,people:list<array{id:int,name:string,email:string,level:string,own:bool}>} */
	public function administrators(): array {
		$access = self::administrator_access()->saved();
		$people = array();
		foreach ( get_users(
			array(
				'role'    => self::ADMINISTRATOR,
				'orderby' => 'display_name',
			)
		) as $user ) {
			$people[] = array(
				'id'    => (int) $user->ID,
				'name'  => (string) $user->display_name,
				'email' => (string) $user->user_email,
				'level' => $access->level( (int) $user->ID ),
				'own'   => $access->has_own_level( (int) $user->ID ),
			);
		}
		return array(
			'owners'   => array() !== $access->owners() || $access->locked(),
			'recovery' => RecoveryMode::on(),
			'default'  => $access->default_level(),
			'people'   => $people,
		);
	}

	/**
	 * @param array<int|string,mixed> $levels  Administrator id → `owner`, `default` or a level.
	 * @throws \InvalidArgumentException With `last_owner`, `not_administrator` or `unknown_level`; nothing is saved then.
	 */
	public function save_administrators( array $levels, ?string $fallback ): void {
		$access = self::administrator_access()->saved();
		if ( null !== $fallback ) {
			$access = $access->with_default( $fallback );
		}
		// Raised levels first, so making someone an owner and lowering
		// yourself in one save never trips the last-owner rule.
		uasort( $levels, static fn ( $a, $b ): int => (int) ( AdministratorAccess::OWNER !== $a ) <=> (int) ( AdministratorAccess::OWNER !== $b ) );
		foreach ( $levels as $user_id => $level ) {
			if ( $access->level( (int) $user_id ) !== $level || AdministratorAccess::OWNER !== $level ) {
				$access = $access->with_level( (int) $user_id, is_string( $level ) ? $level : '' );
			}
		}
		update_option( AdministratorAccess::OPTION, $access->config(), false );
		self::forget();
	}

	/** @return list<int> */
	private static function administrator_ids(): array {
		return array_map(
			'intval',
			get_users(
				array(
					'role'   => self::ADMINISTRATOR,
					'fields' => 'ID',
				)
			)
		);
	}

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
