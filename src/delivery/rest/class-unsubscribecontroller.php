<?php
/**
 * One-click unsubscribe from, and confirmation of, reviewer notifications.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Delivery\Rest;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Throwable;
use Vifee\Application\NotificationService;
use Vifee\Domain\Repository\ReviewerRepository;
use Vifee\Domain\Uuid;

/**
 * Public by necessity: the recipient is following a link from an email client
 * and has no session. The signed token is the whole authorisation — it proves
 * the holder received mail addressed to that one reviewer, and it is useless
 * for any other.
 *
 * State changes ONLY on POST. The email link is a plain GET, which lands on a
 * confirmation page with a submit button — mail scanners, SafeLinks and
 * gateway antivirus prefetch GETs constantly, and a GET-that-unsubscribes
 * would silently opt real recipients out without them ever clicking.
 *
 * Every response is deliberately identical whether the reviewer existed or
 * not, so the endpoint cannot be used to test whether a given UUID is a real
 * reviewer on this site.
 */
final class UnsubscribeController {
	use EnvelopeResponse;

	public function __construct(
		private readonly ReviewerRepository $reviewers,
		private readonly NotificationService $notifications
	) {}

	public function register(): void {
		$args = array(
			'reviewer' => array(
				'required' => true,
				'type'     => 'string',
			),
			'token'    => array(
				'required' => true,
				'type'     => 'string',
			),
		);
		register_rest_route(
			'vifee/v1',
			'/notifications/confirm',
			array(
				'methods'             => array( \WP_REST_Server::READABLE, \WP_REST_Server::CREATABLE ),
				'permission_callback' => '__return_true',
				'callback'            => array( $this, 'confirm' ),
				'args'                => $args,
			)
		);
		register_rest_route(
			'vifee/v1',
			'/notifications/unsubscribe',
			array(
				'methods'             => array( \WP_REST_Server::READABLE, \WP_REST_Server::CREATABLE ),
				'permission_callback' => '__return_true',
				'callback'            => array( $this, 'unsubscribe' ),
				'args'                => $args,
			)
		);
	}

	public function unsubscribe( \WP_REST_Request $request ): \WP_REST_Response {
		$reviewer = (string) $request->get_param( 'reviewer' );
		$token    = (string) $request->get_param( 'token' );

		if ( \WP_REST_Server::CREATABLE === $request->get_method() ) {
			$response = $this->handle_confirmation( $reviewer, $token );
			if ( ! wp_is_json_request() ) {
				$this->render_done_page( (string) $response->get_data()['data']['message'] );
			}
			return $response;
		}
		$this->render_confirmation_page( $this->notifications->unsubscribe_token_matches( $reviewer, $token ), $reviewer, $token );
	}

	/** Same shape as unsubscribe: GET asks, only POST changes anything. */
	public function confirm( \WP_REST_Request $request ): \WP_REST_Response {
		$reviewer = (string) $request->get_param( 'reviewer' );
		$token    = (string) $request->get_param( 'token' );
		$valid    = 1 === preg_match( '/^[0-9a-f-]{36}$/', $reviewer ) && $this->notifications->confirmation_token_matches( $reviewer, $token );

		if ( \WP_REST_Server::CREATABLE === $request->get_method() ) {
			if ( $valid ) {
				try {
					$this->reviewers->confirm_email( Uuid::from_string( $reviewer ) );
				} catch ( Throwable ) { // phpcs:ignore Generic.CodeAnalysis.EmptyStatement.DetectedCatch -- a vanished reviewer has nothing left to confirm.
				}
			}
			$message = $valid
				? __( 'Thanks. You will get an email when somebody replies to your feedback.', 'vifee-visual-feedback' )
				: __( 'This confirmation link is not valid.', 'vifee-visual-feedback' );
			if ( ! wp_is_json_request() ) {
				$this->render_done_page( $message, __( 'Confirm your email address', 'vifee-visual-feedback' ) );
			}
			return $valid ? $this->success( array( 'message' => $message ) ) : $this->error( 'invalid_token', $message, 400 );
		}

		status_header( 200 );
		nocache_headers();
		header( 'Content-Type: text/html; charset=utf-8' );
		if ( ! $valid ) {
			wp_die( esc_html__( 'This confirmation link is not valid.', 'vifee-visual-feedback' ), esc_html__( 'Confirm your email address', 'vifee-visual-feedback' ), array( 'response' => 200 ) );
		}
		// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- every interpolated value is escaped inline.
		wp_die(
			'<p>' . esc_html__( 'Get an email when somebody replies to your feedback on this site?', 'vifee-visual-feedback' ) . '</p>'
			. '<form method="post" action="">'
			. '<input type="hidden" name="reviewer" value="' . esc_attr( $reviewer ) . '">'
			. '<input type="hidden" name="token" value="' . esc_attr( $token ) . '">'
			. '<button type="submit">' . esc_html__( 'Confirm my address', 'vifee-visual-feedback' ) . '</button>'
			. '</form>',
			esc_html__( 'Confirm your email address', 'vifee-visual-feedback' ),
			array( 'response' => 200 )
		);
		// phpcs:enable WordPress.Security.EscapeOutput.OutputNotEscaped
		exit;
	}

	private function handle_confirmation( string $reviewer, string $token ): \WP_REST_Response {
		if ( $this->notifications->unsubscribe_token_matches( $reviewer, $token ) ) {
			try {
				$this->reviewers->unsubscribe( Uuid::from_string( $reviewer ) );
			} catch ( Throwable ) { // phpcs:ignore Generic.CodeAnalysis.EmptyStatement.DetectedCatch -- a malformed uuid or vanished reviewer is not worth reporting: no more mail already holds.
			}
		}
		return $this->success(
			array(
				'message' => __( 'You will no longer receive email about this feedback.', 'vifee-visual-feedback' ),
			)
		);
	}

	/** The confirmation form posts url-encoded from a browser, so it gets a page, not the JSON envelope. */
	private function render_done_page( string $message, string $title = '' ): never {
		nocache_headers();
		wp_die(
			esc_html( $message ),
			esc_html( '' !== $title ? $title : __( 'Unsubscribe from feedback notifications', 'vifee-visual-feedback' ) ),
			array( 'response' => 200 )
		);
		exit;
	}

	/**
	 * Minimal interstitial a human confirms before anything changes. Rendered
	 * as HTML rather than the JSON envelope because the audience is a person
	 * stepping out of a mail client, not an API consumer.
	 */
	private function render_confirmation_page( bool $token_valid, string $reviewer, string $token ): never {
		status_header( 200 );
		nocache_headers();
		header( 'Content-Type: text/html; charset=utf-8' );

		if ( ! $token_valid || 1 !== preg_match( '/^[0-9a-f-]{36}$/', $reviewer ) ) {
			wp_die(
				esc_html__( 'This unsubscribe link is not valid. If you keep receiving mail through it, contact the site administrator.', 'vifee-visual-feedback' ),
				esc_html__( 'Unsubscribe', 'vifee-visual-feedback' ),
				array( 'response' => 200 )
			);
		}

		$confirm = esc_html__( 'Confirm unsubscribe', 'vifee-visual-feedback' );
		// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- every interpolated value is escaped directly above/below.
		wp_die(
			'<p>' . esc_html__( 'Stop receiving email notifications about your feedback on this site?', 'vifee-visual-feedback' ) . '</p>'
			. '<form method="post" action="">'
			. '<input type="hidden" name="reviewer" value="' . esc_attr( $reviewer ) . '">'
			. '<input type="hidden" name="token" value="' . esc_attr( $token ) . '">'
			. '<button type="submit">' . esc_html( $confirm ) . '</button>'
			. '</form>',
			esc_html__( 'Unsubscribe from feedback notifications', 'vifee-visual-feedback' ),
			array( 'response' => 200 )
		);
		// phpcs:enable WordPress.Security.EscapeOutput.OutputNotEscaped
		exit; // wp_die() above renders the whole page; nothing else must run.
	}
}
