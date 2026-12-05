<?php
declare(strict_types=1);

namespace Vifee\Infrastructure\WordPress;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Name and logo shown wherever the plugin presents itself; the colours never change.
 * Filterable through `vifee_branding`.
 */
final class Branding {

	private const NAME = 'Vifee';

	private static ?self $current = null;

	private function __construct(
		private readonly string $name,
		private readonly ?string $logo_url,
	) {}

	public static function current(): self {
		if ( null === self::$current ) {
			$default = self::defaults();
			$values  = apply_filters( 'vifee_branding', $default );
			$values  = is_array( $values ) ? $values : $default;

			$name = is_string( $values['name'] ?? null ) && '' !== trim( $values['name'] ) ? $values['name'] : $default['name'];
			$logo = is_string( $values['logo_url'] ?? null ) && '' !== $values['logo_url'] ? $values['logo_url'] : null;

			self::$current = new self( $name, $logo );
		}
		return self::$current;
	}

	public static function reset(): void {
		self::$current = null;
	}

	/** @return array{name:string,logo_url:string} */
	private static function defaults(): array {
		return array(
			'name'     => self::NAME,
			'logo_url' => VIFEE_URL . 'assets/vifee-logo.svg',
		);
	}

	public function name(): string {
		return $this->name;
	}

	public function logo_url(): ?string {
		return $this->logo_url;
	}

	/** Our own logo stays small; a client's logo may be larger. */
	public function has_vifee_logo(): bool {
		return self::defaults()['logo_url'] === $this->logo_url;
	}

	public function is_default(): bool {
		return array( $this->name, $this->logo_url ) === array_values( self::defaults() );
	}
}
