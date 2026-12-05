<?php
declare(strict_types=1);

namespace Vifee\Domain;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

final class ReviewLink {
	public function __construct(
		private readonly Uuid $uuid,
		private readonly string $token_hash,
		private readonly string $created_by,
		private readonly UtcTimestamp $created_at,
		private readonly ?UtcTimestamp $expires_at = null,
		private readonly ?UtcTimestamp $revoked_at = null,
		private readonly string $recipient_name = '',
		private readonly bool $can_view = true,
		private readonly bool $can_comment = true,
		private readonly string $widget_mode = 'comment',
		private readonly string $scope = 'site',
		private readonly ?string $page_key = null
	) {}

	public function uuid(): Uuid {
		return $this->uuid; }
	public function token_hash(): string {
		return $this->token_hash; }
	public function created_by(): string {
		return $this->created_by; }
	public function created_at(): UtcTimestamp {
		return $this->created_at; }
	public function expires_at(): ?UtcTimestamp {
		return $this->expires_at; }
	public function revoked_at(): ?UtcTimestamp {
		return $this->revoked_at; }
	public function recipient_name(): string {
		return $this->recipient_name; }
	public function can_view(): bool {
		return $this->can_view; }
	public function can_comment(): bool {
		return $this->can_comment; }
	public function widget_mode(): string {
		return $this->widget_mode; }
	public function scope(): string {
		return $this->scope; }
	public function page_key(): ?string {
		return $this->page_key; }

	public function allows_view(): bool {
		return $this->can_view; }
	/** A "View" link never comments, whatever its saved comment flag says. */
	public function allows_comment(): bool {
		return $this->can_comment && 'view' !== $this->mode(); }

	public function mode(): string {
		return self::normalise_widget_mode( $this->widget_mode ); }

	public function restricts_to_page(): bool {
		return 'page' === self::normalise_scope( $this->scope ) && null !== $this->page_key && '' !== $this->page_key; }

	/**
	 * Where the link sends the reviewer: the page it is limited to (the key is
	 * scheme-less, so it takes the site's scheme), else the site's home.
	 */
	public function landing_url( string $home_url ): string {
		if ( ! $this->restricts_to_page() ) {
			return $home_url;
		}
		$scheme = 1 === preg_match( '~^(https?)://~i', $home_url, $match ) ? strtolower( $match[1] ) : 'https';
		return $scheme . '://' . $this->page_key;
	}

	public static function normalise_widget_mode( string $mode ): string {
		return in_array( $mode, array( 'comment', 'view', 'clean' ), true ) ? $mode : 'comment'; }

	public static function normalise_scope( string $scope ): string {
		return in_array( $scope, array( 'site', 'page' ), true ) ? $scope : 'site'; }

	public function is_active( UtcTimestamp $now ): bool {
		return null === $this->revoked_at && ( null === $this->expires_at || ! $this->expires_at->is_before( $now ) );
	}
}
