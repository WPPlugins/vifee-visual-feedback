<?php
/**
 * Who owns Vifee on a site and what the other administrators may do in it.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Infrastructure\WordPress;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use InvalidArgumentException;

/**
 * Owners have full access; any other administrator gets the level set for
 * them or the default one. With no owners chosen every administrator owns
 * Vifee, as before 1.5.1. Once owners are chosen and none of them is an
 * administrator any more, nobody owns Vifee until VIFEE_RECOVERY is used:
 * changing an owner's role must not hand full access to everyone else.
 * Pure rules: the caller passes the stored option and the ids of the
 * site's administrators.
 */
final class AdministratorAccess {
	public const OPTION  = 'vifee_admin_access';
	public const OWNER   = 'owner';
	public const DEFAULT = 'default';
	public const LEVELS  = array( AccessLevel::MANAGER, AccessLevel::TEAM, AccessLevel::CLIENT, AccessLevel::NONE );

	/** @var list<int> */
	private array $owners;

	/** @var list<int> Owners as saved, administrators or not. */
	private array $saved_owners;

	private string $default;

	/** @var array<int,string> */
	private array $levels;

	/**
	 * @param array<mixed> $config         The stored option.
	 * @param list<int>    $administrators Ids of this site's administrators.
	 * @param bool         $recovery       VIFEE_RECOVERY: every administrator owns Vifee, the saved owners stay.
	 */
	public function __construct( array $config, private readonly array $administrators, private bool $recovery = false ) {
		$owners             = is_array( $config['owners'] ?? null ) ? array_map( 'intval', $config['owners'] ) : array();
		$this->saved_owners = array_values( array_unique( $owners ) );
		$this->owners       = array_values( array_intersect( $this->saved_owners, $administrators ) );
		$this->default      = in_array( $config['default'] ?? null, self::LEVELS, true ) ? $config['default'] : AccessLevel::CLIENT;
		$this->levels       = array();
		foreach ( is_array( $config['levels'] ?? null ) ? $config['levels'] : array() as $id => $level ) {
			if ( is_int( $id ) && in_array( $level, self::LEVELS, true ) ) {
				$this->levels[ $id ] = $level;
			}
		}
	}

	/** @return array{owners:list<int>,default:string,levels:array<int,string>} */
	public static function seed( int $user_id ): array {
		return array(
			'owners'  => array( $user_id ),
			'default' => AccessLevel::CLIENT,
			'levels'  => array(),
		);
	}

	/** @return list<int> */
	public function owners(): array {
		return $this->owners;
	}

	/** The saved setup as Settings → Access shows and changes it, recovery aside. */
	public function saved(): self {
		$saved           = clone $this;
		$saved->recovery = false;
		return $saved;
	}

	public function everyone_owns(): bool {
		return $this->recovery || ( array() === $this->owners && ! $this->locked() );
	}

	/** Owners were chosen, but none of them is an administrator now. */
	public function locked(): bool {
		return array() === $this->owners && array() !== $this->saved_owners;
	}

	/** @return list<int> */
	public function saved_owners(): array {
		return $this->saved_owners;
	}

	public function default_level(): string {
		return $this->default;
	}

	/** An administrator's level: `owner` or one of LEVELS. */
	public function level( int $user_id ): string {
		if ( $this->everyone_owns() || in_array( $user_id, $this->owners, true ) ) {
			return self::OWNER;
		}
		return $this->levels[ $user_id ] ?? $this->default;
	}

	/** Whether the administrator's level was set for them rather than taken from the default. */
	public function has_own_level( int $user_id ): bool {
		return isset( $this->levels[ $user_id ] );
	}

	/**
	 * The Vifee capabilities to put over a user's own: all four for an
	 * administrator, only `administer_vifee` for anyone else.
	 *
	 * @return array<string,bool>
	 */
	public function caps( int $user_id, bool $manage_options ): array {
		if ( ! in_array( $user_id, $this->administrators, true ) ) {
			return array( Capabilities::ADMINISTER => $manage_options && $this->everyone_owns() );
		}
		$level = $this->level( $user_id );
		$have  = self::OWNER === $level ? Capabilities::ALL : AccessLevel::caps( $level );
		$caps  = array( Capabilities::ADMINISTER => self::OWNER === $level );
		foreach ( Capabilities::ALL as $cap ) {
			$caps[ $cap ] = in_array( $cap, $have, true );
		}
		return $caps;
	}

	/** @param string $level `owner`, `default` or one of LEVELS. */
	public function with_level( int $user_id, string $level ): self {
		if ( ! in_array( $user_id, $this->administrators, true ) ) {
			throw new InvalidArgumentException( 'not_administrator' );
		}
		if ( self::OWNER !== $level && self::DEFAULT !== $level && ! in_array( $level, self::LEVELS, true ) ) {
			throw new InvalidArgumentException( 'unknown_level' );
		}
		$next = clone $this;
		unset( $next->levels[ $user_id ] );
		if ( self::OWNER === $level ) {
			if ( ( array() !== $next->owners || $next->locked() ) && ! in_array( $user_id, $next->owners, true ) ) {
				$next->owners[]     = $user_id;
				$next->saved_owners = $next->owners;
			}
			return $next;
		}
		$owners       = array() === $next->owners && ! $next->locked() ? $this->administrators : $next->owners;
		$next->owners = array_values( array_diff( $owners, array( $user_id ) ) );
		if ( array() === $next->owners ) {
			throw new InvalidArgumentException( 'last_owner' );
		}
		$next->saved_owners = $next->owners;
		if ( self::DEFAULT !== $level ) {
			$next->levels[ $user_id ] = $level;
		}
		return $next;
	}

	public function with_default( string $level ): self {
		if ( ! in_array( $level, self::LEVELS, true ) ) {
			throw new InvalidArgumentException( 'unknown_level' );
		}
		$next          = clone $this;
		$next->default = $level;
		return $next;
	}

	/** @return array{owners:list<int>,default:string,levels:array<int,string>} */
	public function config(): array {
		return array(
			'owners'  => $this->locked() ? $this->saved_owners : $this->owners,
			'default' => $this->default,
			'levels'  => $this->levels,
		);
	}
}
