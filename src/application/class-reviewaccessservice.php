<?php
declare(strict_types=1);

namespace Vifee\Application;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use DateInterval;
use DateTimeImmutable;
use DateTimeZone;
use InvalidArgumentException;
use Vifee\Domain\ActivatedSession;
use Vifee\Domain\Actor;
use Vifee\Domain\Clock;
use Vifee\Domain\PageIdentity;
use Vifee\Domain\PlainReviewToken;
use Vifee\Domain\RateLimiter;
use Vifee\Domain\ReviewLink;
use Vifee\Domain\Reviewer;
use Vifee\Domain\ReviewSession;
use Vifee\Domain\SecretService;
use Vifee\Domain\UtcTimestamp;
use Vifee\Domain\UuidGenerator;
use Vifee\Domain\Repository\ReviewLinkRepository;
use Vifee\Domain\Repository\ReviewerRepository;
use Vifee\Domain\Repository\SessionRepository;
use Vifee\Domain\Repository\TransactionManager;

final class ReviewAccessService {
	/**
	 * Per-request memo of the link behind each resolved guest actor.
	 *
	 * resolve_session() already loads the link to validate the session; this
	 * cache exposes it to callers (bootstrap payload, frontend loader) without
	 * a second query and without widening the resolution seam itself.
	 *
	 * @var array<string, ReviewLink>
	 */
	private array $session_links = array();

	/**
	 * Per-request memo of the active session behind each secret hash (null
	 * for an unknown, expired or non-matching secret), and of the actor
	 * behind each session. A guest mutation validates the CSRF token and
	 * then resolves the actor for the same secret; a front-end page load does
	 * it the other way round.
	 *
	 * @var array<string, ?ReviewSession>
	 */
	private array $sessions_by_hash = array();

	/** @var array<string, ?Actor> */
	private array $actors_by_session = array();

	public function __construct(
		private readonly ReviewLinkRepository $links,
		private readonly ReviewerRepository $reviewers,
		private readonly SessionRepository $sessions,
		private readonly TransactionManager $transactions,
		private readonly SecretService $secrets,
		private readonly UuidGenerator $uuids,
		private readonly RateLimiter $rate_limiter,
		private readonly Clock $clock
	) {}

	/**
	 * Mints a review link.
	 *
	 * Unknown enum values in $options fall back through the domain whitelists
	 * (ReviewLink::normalise_*), and page scope without a non-empty binding is
	 * rejected so a zero-visibility link can never be minted. Omitted keys
	 * default to full rights, comment widget, site-wide scope.
	 *
	 * @param array<string, mixed> $options can_view:bool, can_comment:bool,
	 *                                      widget_mode:string, scope:string, page_key:?string, recipient_name:string.
	 */
	public function create_link( ?UtcTimestamp $expires_at, Actor $manager, array $options = array() ): PlainReviewToken {
		if ( ! $manager->is_manager() ) {
			throw new AccessDeniedException( __( 'Only managers can create review links.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		list( $can_view, $can_comment, $widget_mode, $scope, $page_key ) = $this->resolve_link_options( $options );
		$plain = $this->secrets->generate();
		$link  = new ReviewLink(
			$this->uuids->generate(),
			$this->secrets->hash( $plain ),
			$manager->identity(),
			$this->clock->now(),
			$expires_at,
			null,
			mb_substr( (string) ( $options['recipient_name'] ?? '' ), 0, 120 ),
			$can_view,
			$can_comment,
			$widget_mode,
			$scope,
			$page_key
		);
		$this->links->save( $link );
		return new PlainReviewToken( $link->uuid(), $plain );
	}

	/**
	 * @param array<string, mixed> $options
	 * @return array{0: bool, 1: bool, 2: string, 3: string, 4: ?string}
	 */
	private function resolve_link_options( array $options ): array {
		$can_view    = array_key_exists( 'can_view', $options ) ? (bool) $options['can_view'] : true;
		$can_comment = array_key_exists( 'can_comment', $options ) ? (bool) $options['can_comment'] : true;
		$widget_mode = ReviewLink::normalise_widget_mode( isset( $options['widget_mode'] ) ? (string) $options['widget_mode'] : 'comment' );
		$scope       = ReviewLink::normalise_scope( isset( $options['scope'] ) ? (string) $options['scope'] : 'site' );
		$raw_page    = $options['page_key'] ?? null;
		$page_key    = is_string( $raw_page ) && '' !== $raw_page ? $this->normalise_page_key( $raw_page ) : null;
		if ( 'page' === $scope && null === $page_key ) {
			throw new InvalidArgumentException( __( 'A single-page review link requires a page URL.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		if ( 'site' === $scope ) {
			$page_key = null;
		}
		return array( $can_view, $can_comment, $widget_mode, $scope, $page_key );
	}

	/** Stored exactly like a feedback row's key, whatever form the link form sent. */
	private function normalise_page_key( string $value ): string {
		return PageIdentity::key_from_input( $value );
	}

	public function activate( string $plain_token, string $name, ?string $email, string $rate_key = 'unknown' ): ActivatedSession {
		$name = trim( $name );
		if ( '' === $name || mb_strlen( $name ) > 80 ) {
			throw new InvalidArgumentException( __( 'Reviewer name is required.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		$link = $this->link_for_token( $plain_token );
		// A "Hidden widget" link never mounts the widget, so a session minted
		// from it could only be used outside the product, straight against the API.
		if ( null === $link || 'clean' === $link->mode() ) {
			$this->rate_limiter->assert_allowed( 'review_activation', $rate_key, 10, 900 );
			throw new AccessDeniedException( __( 'Review link is invalid.', 'vifee-visual-feedback' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- exception messages here are static literals / __() translations only, never request-derived HTML.
		}
		// Per address first, so one holder of the link cannot spend the link's
		// whole budget and lock the other reviewers out; the link-wide cap
		// still bounds how many sessions a shared link can mint.
		$this->rate_limiter->assert_allowed( 'review_activation_link_ip', $link->uuid()->value() . '|' . $rate_key, 10, 900 );
		$this->rate_limiter->assert_allowed( 'review_activation_link', $link->uuid()->value(), 60, 900 );

		return $this->transactions->run(
			function () use ( $link, $name, $email ): ActivatedSession {
				$reviewer = new Reviewer( $this->uuids->generate(), $name, $email );
				$secret   = $this->secrets->generate();
				$csrf     = $this->secrets->generate();
				$session  = new ReviewSession(
					$this->uuids->generate(),
					$link->uuid(),
					$reviewer->uuid(),
					$this->secrets->hash( $secret ),
					$this->secrets->hash( $csrf ),
					$this->plus_days( $this->clock->now(), 30 )
				);
				$this->reviewers->save( $reviewer );
				$this->sessions->save( $session );
				return new ActivatedSession( $session, $reviewer, $secret, $csrf );
			}
		);
	}

	/**
	 * The link a plain activation token currently activates: hash lookup,
	 * active window, constant-time comparison. Returns the link so callers can
	 * read its rights and mode without a second query.
	 */
	public function link_for_token( string $plain_token ): ?ReviewLink {
		$link = $this->known_link_for_token( $plain_token );
		return null !== $link && $link->is_active( $this->clock->now() ) ? $link : null;
	}

	/**
	 * The link a token belongs to whatever its state, so a caller can tell an
	 * expired or revoked link (whose mode still matters) from an unknown token.
	 */
	public function known_link_for_token( string $plain_token ): ?ReviewLink {
		if ( '' === $plain_token ) {
			return null;
		}
		$link = $this->links->find_by_token_hash( $this->secrets->hash( $plain_token ) );
		return null !== $link && $this->secrets->matches( $plain_token, $link->token_hash() ) ? $link : null;
	}

	public function resolve_session( string $plain_secret ): ?Actor {
		$session = $this->active_session( $plain_secret );
		return null === $session ? null : $this->resolve_actor_for_session( $session );
	}

	/** The active session a plain secret authenticates, or null; one lookup per secret per request. */
	private function active_session( string $plain_secret ): ?ReviewSession {
		$hash = $this->secrets->hash( $plain_secret );
		if ( ! array_key_exists( $hash, $this->sessions_by_hash ) ) {
			$session                         = $this->sessions->find_by_secret_hash( $hash );
			$this->sessions_by_hash[ $hash ] = null !== $session
				&& $session->is_active( $this->clock->now() )
				&& $this->secrets->matches( $plain_secret, $session->secret_hash() ) ? $session : null;
		}
		return $this->sessions_by_hash[ $hash ];
	}

	private function resolve_actor_for_session( ReviewSession $session ): ?Actor {
		$key = $session->uuid()->value();
		if ( array_key_exists( $key, $this->actors_by_session ) ) {
			return $this->actors_by_session[ $key ];
		}
		$this->actors_by_session[ $key ] = null;
		$link                            = $this->links->find( $session->review_link_uuid() );
		if ( null === $link || ! $link->is_active( $this->clock->now() ) ) {
			return null;
		}
		$reviewer = $this->reviewers->find( $session->reviewer_uuid() );
		if ( null === $reviewer ) {
			return null;
		}
		$actor = $reviewer->public_actor();
		// The link was already in hand; remember it so link_for_session_actor()
		// can serve the same request without a second lookup.
		$this->session_links[ $actor->identity() ] = $link;
		$this->actors_by_session[ $key ]           = $actor;
		return $actor;
	}

	/**
	 * The review link behind a guest actor previously resolved by
	 * resolve_session() on this instance — the same secret the resolver used,
	 * no re-validation and no extra query. Managers and logged-in users never
	 * pass through session resolution, so they have no link here by design.
	 */
	public function link_for_session_actor( Actor $actor ): ?ReviewLink {
		return $this->session_links[ $actor->identity() ] ?? null;
	}

	public function validate_csrf( string $plain_secret, string $plain_csrf ): bool {
		$session = $this->active_session( $plain_secret );
		if ( null === $session || ! $this->secrets->matches( $plain_csrf, $session->csrf_hash() ) ) {
			return false;
		}
		return null !== $this->resolve_actor_for_session( $session );
	}

	private function plus_days( UtcTimestamp $timestamp, int $days ): UtcTimestamp {
		$date = DateTimeImmutable::createFromFormat( '!Y-m-d H:i:s', $timestamp->database_value(), new DateTimeZone( 'UTC' ) );
		return UtcTimestamp::from_date_time( $date->add( new DateInterval( 'P' . $days . 'D' ) ) );
	}
}
