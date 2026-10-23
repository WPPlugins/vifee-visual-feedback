<?php
/**
 * WordPress admin page for Vifee.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Delivery\Admin;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Vifee\Delivery\Rest\RouteSchemas;
use Vifee\Delivery\Rest\SiteHosts;
use Vifee\Domain\Repository\WorkflowRepository;
use Vifee\Infrastructure\Local\FixedWorkflowRepository;
use Vifee\Infrastructure\WordPress\Branding;
use Vifee\Infrastructure\WordPress\Capabilities;

final class AdminPage {
	private const MENU_SLUG = 'vifee';

	/**
	 * Old submenu slugs mapped onto their hash routes inside the single-page
	 * admin shell. Single source of truth for the legacy redirects; the menu
	 * entries themselves are gone.
	 */
	private const LEGACY_PAGES = array(
		'vifee-settings' => '#/settings',
		'vifee-export'   => '#/export',
	);

	public function __construct(
		private readonly ?RouteSchemas $schemas = null
	) {}

	public static function legacy_target( string $page ): ?string {
		return self::LEGACY_PAGES[ $page ] ?? null;
	}

	/** @return list<array{key:string,label:string,color:string,isDefault:bool}> */
	private function statuses(): array {
		return null !== $this->schemas
			? $this->schemas->statuses()
			: ( new RouteSchemas( new FixedWorkflowRepository() ) )->statuses();
	}

	/** @return list<string> */
	private function priorities(): array {
		return null !== $this->schemas ? $this->schemas->priority_keys() : WorkflowRepository::FIXED_PRIORITY_KEYS;
	}

	/** @return list<array{key:string,label:string,color:string}> */
	private function issue_types(): array {
		return null !== $this->schemas
			? $this->schemas->issue_types()
			: ( new RouteSchemas( new FixedWorkflowRepository() ) )->issue_types();
	}

	/**
	 * The workflow sub-config for the admin bundle: statuses as full
	 * {key,label,color,isDefault} objects, issue types as {key,label,color}, priorities as bare keys.
	 *
	 * @return array{statuses:list<array<string,mixed>>,priorities:list<string>,issueTypes:list<array<string,string>>}
	 */
	private function schemas(): array {
		return array(
			'statuses'   => $this->statuses(),
			'priorities' => $this->priorities(),
			'issueTypes' => $this->issue_types(),
		);
	}

	public function register_menu(): void {
		$name = esc_html( Branding::current()->name() );
		add_menu_page(
			$name,
			$name,
			Capabilities::READ_FEEDBACK,
			self::MENU_SLUG,
			array( $this, 'render' ),
			$this->menu_icon(),
			58
		);
	}

	// A plain file URL renders as an unconstrained <img>, the wrong size in
	// the admin menu; WP only applies its 20x20 icon sizing (and recolors it
	// to match the active color scheme, like every dashicon) when the icon
	// is a data: URI. That recoloring is a silhouette mask keyed off alpha,
	// not the SVG's own fill, so the icon must be flat and background-free.
	private function menu_icon(): string {
		$svg = file_get_contents( VIFEE_PATH . 'assets/vifee-pin-icon.svg' ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- local bundled asset, not a remote URL.
		return 'data:image/svg+xml;base64,' . base64_encode( (string) $svg ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_encode -- data: URI encoding for the admin menu icon, not obfuscation.
	}

	public function register_redirects(): void {
		// wp-admin/includes/menu.php wp_die()s unregistered plugin pages right
		// after firing admin_menu — admin_init never happens for them. The
		// redirect must therefore ride on admin_menu itself, after every menu
		// registration callback had its turn.
		add_action( 'admin_menu', array( $this, 'redirect_legacy_pages' ), PHP_INT_MAX );
	}

	public function redirect_legacy_pages(): void {
		// Presence probe of a public menu slug: no action rides on this GET,
		// the value is sanitized when read below and the capability gate
		// decides whether any redirect ever happens.
		if ( ! isset( $_GET['page'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- see rationale above.
			return;
		}
		$page   = sanitize_text_field( wp_unslash( $_GET['page'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only redirect of a public menu slug, capability enforced below.
		$target = self::legacy_target( $page );
		if ( null === $target || ! current_user_can( Capabilities::READ_FEEDBACK ) ) {
			return;
		}
		wp_safe_redirect( admin_url( 'admin.php?page=vifee' ) . $target );
		exit;
	}

	public function enqueue( string $hook_suffix ): void {
		if ( 'toplevel_page_' . self::MENU_SLUG !== $hook_suffix || ! current_user_can( Capabilities::READ_FEEDBACK ) ) {
			return;
		}

		$script_path = VIFEE_PATH . 'build/admin/vifee-admin.js';
		$style_path  = VIFEE_PATH . 'build/admin/vifee-admin.css';
		if ( ! is_readable( $script_path ) ) {
			return;
		}

		wp_enqueue_script( 'vifee-admin', VIFEE_URL . 'build/admin/vifee-admin.js', array( 'wp-api-fetch', 'wp-element', 'wp-i18n', 'wp-hooks' ), (string) filemtime( $script_path ), true );
		wp_set_script_translations( 'vifee-admin', 'vifee-visual-feedback', VIFEE_PATH . 'languages' );

		// The capability query reads roles in SQL and misses AccessSettings::filter_caps().
		$managers = array_filter(
			get_users(
				array(
					'capability' => Capabilities::MANAGE_FEEDBACK,
					'orderby'    => 'display_name',
					'order'      => 'ASC',
					'fields'     => array( 'ID', 'display_name' ),
				)
			),
			static fn ( $user ): bool => user_can( (int) $user->ID, Capabilities::MANAGE_FEEDBACK )
		);
		$users    = array_map(
			function ( $user ): array {
				$name = (string) $user->display_name;

				return array(
					'id'       => (int) $user->ID,
					'name'     => $name,
					'initials' => $this->initials_for( $name ),
				);
			},
			$managers
		);

		wp_add_inline_script(
			'vifee-admin',
			// Same hardening flags as FrontendLoader::print_runtime(): this
			// payload carries user-supplied display names into an inline
			// <script>, and relying on PHP's default slash-escaping alone to
			// keep a crafted name from closing the tag is a thinner margin than
			// this codebase accepts elsewhere.
			'window.vifeeAdminConfig = ' . wp_json_encode(
				array(
					'apiPath'       => '/vifee/v1/admin/feedback',
					'homeUrl'       => home_url( '/' ),
					'pageHosts'     => SiteHosts::allowed(),
					'logoUrl'       => Branding::current()->logo_url(),
					'brandName'     => Branding::current()->name(),
					'users'         => array_values( $users ),
					'currentUser'   => $this->current_user_payload(),
					'pluginVersion' => VIFEE_VERSION,
					'schemas'       => $this->schemas(),
					'navItems'      => $this->extra_nav_items(),
					'access'        => self::access(),
				),
				JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT
			) . ';',
			'before'
		);
		if ( is_readable( $style_path ) ) {
			wp_enqueue_style( 'vifee-admin', VIFEE_URL . 'build/admin/vifee-admin.css', array(), (string) filemtime( $style_path ) );
			$css = Branding::current()->admin_css();
			if ( '' !== $css ) {
				wp_add_inline_style( 'vifee-admin', $css );
			}
		}
	}

	public function render(): void {
		if ( ! current_user_can( Capabilities::READ_FEEDBACK ) ) {
			wp_die( esc_html__( 'You are not allowed to manage Vifee feedback.', 'vifee-visual-feedback' ) );
		}

		echo '<div class="wrap vifee-admin-wrap"><div id="vifee-admin-root">';
		/* translators: %s: plugin name. */
		echo '<p>' . esc_html( sprintf( __( 'Loading %s…', 'vifee-visual-feedback' ), Branding::current()->name() ) ) . '</p>';
		echo '</div></div>';
	}

	/** @return array{level:string,routes:list<string>} */
	private static function access(): array {
		$admin  = current_user_can( Capabilities::ADMINISTER );
		$links  = current_user_can( Capabilities::MANAGE_REVIEW_LINKS );
		$routes = array( 'board' );
		if ( $links ) {
			$routes[] = 'links';
		}
		if ( $admin ) {
			array_push( $routes, 'export', 'settings' );
		}
		if ( $admin ) {
			$level = 'admin';
		} elseif ( $links ) {
			$level = 'manager';
		} elseif ( current_user_can( Capabilities::MANAGE_FEEDBACK ) ) {
			$level = 'team';
		} else {
			$level = 'client';
		}
		return array(
			'level'  => $level,
			'routes' => $routes,
		);
	}

	private function current_user_payload(): array {
		$current   = wp_get_current_user();
		$name      = (string) $current->display_name;
		$roles     = (array) $current->roles;
		$role_key  = (string) ( $roles[0] ?? '' );
		$role_name = $role_key;

		if ( '' !== $role_key ) {
			$names = wp_roles()->get_names();
			if ( isset( $names[ $role_key ] ) ) {
				$role_name = translate_user_role( $names[ $role_key ] );
			}
		}

		return array(
			'id'       => (int) $current->ID,
			'name'     => $name,
			'initials' => $this->initials_for( $name ),
			'role'     => $role_name,
		);
	}

	/** Lets add-ons (PRO) inject their own pages into this nav; Free has no listener.
	 * @return list<array{url:string,label:string}>
	 */
	private function extra_nav_items(): array {
		return (array) apply_filters( 'vifee_admin_nav_items', array() );
	}

	private function initials_for( string $name ): string {
		$parts = preg_split( '/\s+/', trim( $name ) );
		if ( ! is_array( $parts ) ) {
			$parts = array();
		}
		$initials = strtoupper( mb_substr( (string) ( $parts[0] ?? '?' ), 0, 1 ) . mb_substr( (string) ( $parts[1] ?? '' ), 0, 1 ) );

		return '' !== $initials ? $initials : '?';
	}
}
