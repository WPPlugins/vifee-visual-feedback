<?php
/**
 * Manager REST endpoints for review links.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Delivery\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use DateTimeImmutable;
use DateTimeZone;
use Throwable;
use Vifee\Application\AccessDeniedException;
use Vifee\Application\ReviewAccessService;
use Vifee\Domain\Actor;
use Vifee\Domain\PageIdentity;
use Vifee\Domain\ReviewLink;
use Vifee\Domain\UtcTimestamp;
use Vifee\Domain\Uuid;
use Vifee\Infrastructure\Local\LocalReviewLinkRepository;
use Vifee\Infrastructure\WordPress\WpClock;

final class AdminReviewLinkController {
	use EnvelopeResponse;
	use ManagerPermission;

	public function __construct(
		private readonly ReviewAccessService $access,
		private readonly LocalReviewLinkRepository $links,
		private readonly WpClock $clock
	) {}

	public function register(): void {
		register_rest_route(
			'vifee/v1',
			'/admin/review-links',
			array(
				array(
					'methods'             => \WP_REST_Server::READABLE,
					'permission_callback' => array( $this, 'can_manage_links' ),
					'callback'            => array( $this, 'index' ),
				),
				array(
					'methods'             => \WP_REST_Server::CREATABLE,
					'permission_callback' => array( $this, 'can_manage_links' ),
					'callback'            => array( $this, 'create' ),
					// The enums are the tolerance point: an out-of-whitelist mode
					// or scope is the caller's mistake and must 400 here rather
					// than silently degrade inside the domain normalisers.
					'args'                => array(
						// Null stays legal: the admin form posts expiresAt:null for a no-expiry link.
						'expiresAt'     => array(
							'type' => array( 'string', 'null' ),
						),
						'recipientName' => array(
							'type'      => 'string',
							'maxLength' => 120,
						),
						'canView'       => array(
							'type'              => 'boolean',
							'default'           => true,
							'sanitize_callback' => 'rest_sanitize_boolean',
						),
						'canComment'    => array(
							'type'              => 'boolean',
							'default'           => true,
							'sanitize_callback' => 'rest_sanitize_boolean',
						),
						'widgetMode'    => array(
							'type'    => 'string',
							'default' => 'comment',
							'enum'    => array( 'comment', 'view', 'clean' ),
						),
						'scope'         => array(
							'type'    => 'string',
							'default' => 'site',
							'enum'    => array( 'site', 'page' ),
						),
						'pageKey'       => array(
							'type'      => 'string',
							'maxLength' => 2048,
						),
						// Add-on fields from the link form; see vifee_review_link_created.
						'extensions'    => array(
							'type' => 'object',
						),
					),
				),
			)
		);
		register_rest_route(
			'vifee/v1',
			'/admin/review-links/(?P<uuid>[0-9a-f-]{36})',
			array(
				'methods'             => \WP_REST_Server::DELETABLE,
				'permission_callback' => array( $this, 'can_manage_links' ),
				'callback'            => array( $this, 'revoke' ),
			)
		);
	}

	public function index(): \WP_REST_Response {
		$links = $this->links->all();
		cache_users( array_values( array_unique( array_filter( array_map( array( self::class, 'author_id' ), $links ) ) ) ) );
		return $this->success( array_map( array( $this, 'present' ), $links ) );
	}

	public function create( \WP_REST_Request $request ): \WP_REST_Response {
		$expires_at = $this->expiry( $request->get_param( 'expiresAt' ) );
		if ( $expires_at instanceof \WP_Error ) {
			return $this->error( 'invalid_expiry', $expires_at->get_error_message(), 400 );
		}
		$recipient_name = sanitize_text_field( (string) $request->get_param( 'recipientName' ) );
		$options        = array(
			'can_view'       => (bool) $request->get_param( 'canView' ),
			'can_comment'    => (bool) $request->get_param( 'canComment' ),
			'widget_mode'    => (string) $request->get_param( 'widgetMode' ),
			'scope'          => (string) $request->get_param( 'scope' ),
			'recipient_name' => $recipient_name,
		);
		$page_key       = $request->get_param( 'pageKey' );
		if ( is_string( $page_key ) && '' !== $page_key ) {
			// The link's address is built from this page and carries the token.
			if ( 'page' === $options['scope'] && ! self::on_site( $page_key ) ) {
				return $this->error( 'invalid_page', __( 'The page must belong to this site.', 'vifee-visual-feedback' ), 400 );
			}
			$options['page_key'] = $page_key;
		}
		try {
			$plain = $this->access->create_link(
				$expires_at,
				Actor::for_wp_user( get_current_user_id(), (string) wp_get_current_user()->display_name, true ),
				$options
			);
		} catch ( AccessDeniedException ) {
			return $this->error( 'forbidden', __( 'Only managers can create review links.', 'vifee-visual-feedback' ), 403 ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- static literal error message.
		} catch ( \InvalidArgumentException $exception ) {
			return $this->error( 'invalid_options', $exception->getMessage(), 400 );
		}
		$extensions = $request->get_param( 'extensions' );
		/**
		 * Fires after a review link was created, with the add-on fields the
		 * link form sent under `extensions`.
		 *
		 * @param string               $link_uuid  New link UUID.
		 * @param array<string, mixed> $extensions Add-on form values.
		 */
		do_action( 'vifee_review_link_created', $plain->link_uuid()->value(), is_array( $extensions ) ? $extensions : array() );
		$link = $this->links->find( $plain->link_uuid() );
		if ( null === $link ) {
			return $this->error( 'server_error', __( 'The request could not be completed.', 'vifee-visual-feedback' ), 500 );
		}
		$data          = $this->present( $link );
		$data['token'] = $plain->value();
		$data['url']   = add_query_arg( 'vifee_token', rawurlencode( $plain->value() ), $link->landing_url( home_url( '/' ) ) );
		return $this->success( $data, 201 );
	}

	private static function on_site( string $page_key ): bool {
		try {
			$page = PageIdentity::from_url( 1 === preg_match( '~^https?://~i', $page_key ) ? $page_key : 'https://' . $page_key );
		} catch ( Throwable ) {
			return false;
		}
		foreach ( SiteHosts::allowed() as $host ) {
			if ( $page->is_on_host( $host ) ) {
				return true;
			}
		}
		return false;
	}

	public function revoke( \WP_REST_Request $request ): \WP_REST_Response {
		try {
			$uuid = Uuid::from_string( (string) $request['uuid'] );
		} catch ( Throwable $error ) {
			return $this->error( 'invalid_uuid', __( 'Invalid review link identifier.', 'vifee-visual-feedback' ), 400 );
		}
		$link = $this->links->find( $uuid );
		if ( null === $link ) {
			return $this->error( 'not_found', __( 'Review link was not found.', 'vifee-visual-feedback' ), 404 );
		}
		if ( rest_sanitize_boolean( $request->get_param( 'permanent' ) ) ) {
			if ( null === $link->revoked_at() || ! $this->links->delete_revoked( $uuid ) ) {
				return $this->error( 'not_revoked', __( 'Only a revoked review link can be deleted.', 'vifee-visual-feedback' ), 409 );
			}
			/**
			 * Fires after a revoked review link was deleted.
			 *
			 * @param string $link_uuid Deleted link UUID.
			 */
			do_action( 'vifee_review_link_deleted', $uuid->value() );
			return $this->success( null );
		}
		$this->links->revoke( $uuid, $this->clock->now() );
		return $this->success( $this->present( $this->links->find( $uuid ) ?? $link ) );
	}

	private function expiry( mixed $value ): UtcTimestamp|\WP_Error|null {
		if ( null === $value || '' === $value ) {
			return null;
		}
		$value = (string) $value;
		if ( 1 !== preg_match( '/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/', $value ) ) {
			return new \WP_Error( 'invalid_expiry', __( 'Expiry must be an exact UTC date and time.', 'vifee-visual-feedback' ) );
		}
		$date = DateTimeImmutable::createFromFormat( '!Y-m-d\TH:i:s\Z', $value, new DateTimeZone( 'UTC' ) );
		return false === $date ? new \WP_Error( 'invalid_expiry', __( 'Expiry date is invalid.', 'vifee-visual-feedback' ) ) : UtcTimestamp::from_date_time( $date );
	}

	private static function author_id( ReviewLink $link ): int {
		return str_starts_with( $link->created_by(), 'wp:' ) ? (int) substr( $link->created_by(), 3 ) : 0;
	}

	/** @return array<string, mixed> */
	private function present( ReviewLink $link ): array {
		$user_id = self::author_id( $link );
		$user    = get_userdata( $user_id );
		$data    = array(
			'uuid'          => $link->uuid()->value(),
			'createdAt'     => $link->created_at()->iso8601(),
			'expiresAt'     => $link->expires_at()?->iso8601(),
			'revokedAt'     => $link->revoked_at()?->iso8601(),
			'recipientName' => $link->recipient_name(),
			'canView'       => $link->can_view(),
			'canComment'    => $link->can_comment(),
			'widgetMode'    => $link->mode(),
			'scope'         => ReviewLink::normalise_scope( $link->scope() ),
			'pageKey'       => $link->page_key(),
			'createdBy'     => array(
				'id'          => $user_id,
				'displayName' => $user instanceof \WP_User ? $user->display_name : __( 'Unknown user', 'vifee-visual-feedback' ),
			),
		);

		/**
		 * Filters a review link as the Links screen receives it. Add-ons put
		 * their own data under `extensions.<name>`.
		 *
		 * @param array<string, mixed> $data Presented link.
		 * @param ReviewLink           $link Source link.
		 */
		return apply_filters( 'vifee_review_link_data', $data, $link );
	}
}
