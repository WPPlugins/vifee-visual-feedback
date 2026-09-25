<?php
declare(strict_types=1);

namespace Vifee\Infrastructure\WordPress;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Name, logo and colour shown wherever the plugin presents itself.
 * Filterable through `vifee_branding`.
 */
final class Branding {

	private const NAME  = 'Vifee';
	private const COLOR = '#ff8800';

	private static ?self $current = null;

	private function __construct(
		private readonly string $name,
		private readonly ?string $logo_url,
		private readonly string $color,
	) {}

	public static function current(): self {
		if ( null === self::$current ) {
			$default = self::defaults();
			$values  = apply_filters( 'vifee_branding', $default );
			$values  = is_array( $values ) ? $values : $default;

			$name = is_string( $values['name'] ?? null ) && '' !== trim( $values['name'] ) ? $values['name'] : $default['name'];
			$logo = is_string( $values['logo_url'] ?? null ) && '' !== $values['logo_url'] ? $values['logo_url'] : null;

			self::$current = new self( $name, $logo, self::normalize_color( $values['color'] ?? null ) );
		}
		return self::$current;
	}

	public static function reset(): void {
		self::$current = null;
	}

	/** @return array{name:string,logo_url:string,color:string} */
	private static function defaults(): array {
		return array(
			'name'     => self::NAME,
			'logo_url' => VIFEE_URL . 'assets/vifee-logo.svg',
			'color'    => self::COLOR,
		);
	}

	public function name(): string {
		return $this->name;
	}

	public function logo_url(): ?string {
		return $this->logo_url;
	}

	public function color(): string {
		return $this->color;
	}

	public function is_default(): bool {
		return array( $this->name, $this->logo_url, $this->color ) === array_values( self::defaults() );
	}

	/** @return array{brand:string,hover:string,active:string,light:string,border:string,glow:string,on-brand:string} */
	public function palette(): array {
		$rgb = self::rgb( $this->color );

		return array(
			'brand'    => $this->color,
			'hover'    => self::mix( $rgb, 0, 0.12 ),
			'active'   => self::mix( $rgb, 0, 0.24 ),
			'light'    => self::mix( $rgb, 255, 0.9 ),
			'border'   => self::mix( $rgb, 255, 0.7 ),
			'glow'     => sprintf( 'rgba(%d,%d,%d,0.18)', ...$rgb ),
			'on-brand' => self::ratio( $rgb, array( 255, 255, 255 ) ) >= self::ratio( $rgb, array( 32, 32, 32 ) ) ? '#ffffff' : '#202020',
		);
	}

	/** @return array<string,string> CSS variable name => value. */
	public function tokens( string $prefix ): array {
		$tokens = array();
		foreach ( $this->palette() as $key => $value ) {
			$name                            = in_array( $key, array( 'brand', 'on-brand' ), true ) ? $key : 'brand-' . $key;
			$tokens[ "--{$prefix}-{$name}" ] = $value;
		}
		return $tokens;
	}

	/** Inline CSS for the admin panel; empty for the default brand. */
	public function admin_css(): string {
		if ( $this->is_default() ) {
			return '';
		}
		return ':root,.vifee-admin,.vifee-shell{' . $this->css_variables( 'vifee' ) . '--vifee-accent:var(--vifee-brand);--vifee-accent-hover:var(--vifee-brand-hover);--vifee-accent-active:var(--vifee-brand-active);'
			. '--vifee-primary:var(--vifee-brand);--vifee-primary-hover:var(--vifee-brand-hover);--vifee-primary-active:var(--vifee-brand-active);--vifee-on-primary:var(--vifee-on-brand);}';
	}

	/** WCAG contrast ratio of the brand colour against another colour. */
	public function contrast( string $color ): float {
		return self::ratio( self::rgb( $this->color ), self::rgb( self::normalize_color( $color ) ) );
	}

	public function css_variables( string $prefix ): string {
		$css = '';
		foreach ( $this->tokens( $prefix ) as $name => $value ) {
			$css .= "{$name}:{$value};";
		}
		return $css;
	}

	private static function normalize_color( mixed $color ): string {
		if ( ! is_string( $color ) || ! preg_match( '/^#([0-9a-f]{3}|[0-9a-f]{6})$/i', $color ) ) {
			return self::COLOR;
		}
		$hex = strtolower( substr( $color, 1 ) );
		if ( 3 === strlen( $hex ) ) {
			$hex = $hex[0] . $hex[0] . $hex[1] . $hex[1] . $hex[2] . $hex[2];
		}
		return '#' . $hex;
	}

	/** @return array{int,int,int} */
	private static function rgb( string $color ): array {
		return array_map( 'hexdec', str_split( substr( $color, 1 ), 2 ) );
	}

	/** @param array{int,int,int} $rgb */
	private static function mix( array $rgb, int $with, float $amount ): string {
		return '#' . implode( '', array_map( static fn ( int $c ): string => sprintf( '%02x', (int) round( $c + ( $with - $c ) * $amount ) ), $rgb ) );
	}

	/**
	 * @param array{int,int,int} $a
	 * @param array{int,int,int} $b
	 */
	private static function ratio( array $a, array $b ): float {
		$la = self::luminance( $a );
		$lb = self::luminance( $b );
		return ( max( $la, $lb ) + 0.05 ) / ( min( $la, $lb ) + 0.05 );
	}

	/** @param array{int,int,int} $rgb */
	private static function luminance( array $rgb ): float {
		$channel = static function ( int $c ): float {
			$c /= 255;
			return $c <= 0.03928 ? $c / 12.92 : ( ( $c + 0.055 ) / 1.055 ) ** 2.4;
		};
		return 0.2126 * $channel( $rgb[0] ) + 0.7152 * $channel( $rgb[1] ) + 0.0722 * $channel( $rgb[2] );
	}
}
