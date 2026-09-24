<?php
declare(strict_types=1);

namespace Vifee\Infrastructure\Local;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use RuntimeException;
use Vifee\Domain\Clock;
use Vifee\Domain\PrivateDataCipher;
use Vifee\Domain\Reviewer;
use Vifee\Domain\Uuid;
use Vifee\Domain\Repository\ReviewerRepository;

final class LocalReviewerRepository implements ReviewerRepository {
	/**
	 * Option storing the persistent HMAC key for `email_hash` lookups. It
	 * must never be a WordPress salt: salt rotation is routine and would
	 * silently orphan every stored hash, breaking GDPR erase/export lookup.
	 */
	public const EMAIL_HASH_KEY_OPTION = 'vifee_email_hash_key';

	public function __construct(
		private readonly \wpdb $wpdb,
		private readonly string $table,
		private readonly PrivateDataCipher $cipher,
		private readonly Clock $clock,
		private readonly string $email_hash_key
	) {}

	public function save( Reviewer $reviewer ): void {
		$email = $reviewer->private_email();
		$now   = $this->clock->now()->database_value();
		$ok    = $this->wpdb->insert(
			$this->table,
			array(
				'uuid'             => $reviewer->uuid()->value(),
				'wp_user_id'       => $reviewer->wp_user_id(),
				'display_name'     => $reviewer->display_name(),
				'email_hash'       => null === $email ? null : hash_hmac( 'sha256', strtolower( $email ), $this->email_hash_key ),
				'email_ciphertext' => null === $email ? null : $this->cipher->encrypt( $email ),
				'created_at_utc'   => $now,
				'updated_at_utc'   => $now,
			),
			array( '%s', '%d', '%s', '%s', '%s', '%s', '%s' )
		);
		if ( false === $ok ) {
			throw new RuntimeException( 'Reviewer could not be saved.' ); }
	}

	public function find( Uuid $uuid ): ?Reviewer {
		$wpdb = $this->wpdb;
		$row  = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM %i WHERE uuid = %s', $this->table, $uuid->value() ), ARRAY_A );
		if ( ! is_array( $row ) ) {
			return null; }
		$email = null === $row['email_ciphertext'] ? null : $this->cipher->decrypt( $row['email_ciphertext'] );
		return new Reviewer( Uuid::from_string( $row['uuid'] ), $row['display_name'], $email, null === $row['wp_user_id'] ? null : (int) $row['wp_user_id'] );
	}

	/** The oldest guest (not a WordPress user) who left this address. */
	public function find_guest_by_email( string $email ): ?Reviewer {
		$wpdb = $this->wpdb;
		$uuid = $wpdb->get_var(
			$wpdb->prepare(
				'SELECT uuid FROM %i WHERE email_hash = %s AND wp_user_id IS NULL ORDER BY id ASC LIMIT 1',
				$this->table,
				hash_hmac( 'sha256', strtolower( $email ), $this->email_hash_key )
			)
		);
		return null === $uuid ? null : $this->find( Uuid::from_string( (string) $uuid ) );
	}

	public function local_id( Uuid $uuid ): int {
		$wpdb = $this->wpdb;
		$id   = $wpdb->get_var( $wpdb->prepare( 'SELECT id FROM %i WHERE uuid = %s', $this->table, $uuid->value() ) );
		if ( null === $id ) {
			throw new RuntimeException( 'Reviewer does not exist.' ); }
		return (int) $id;
	}

	public function notifiable_email( Uuid $uuid ): ?string {
		$wpdb = $this->wpdb;
		$row  = $wpdb->get_row(
			$wpdb->prepare( 'SELECT email_ciphertext, unsubscribed_at_utc FROM %i WHERE uuid = %s', $this->table, $uuid->value() ),
			ARRAY_A
		);
		if ( ! is_array( $row ) || null !== ( $row['unsubscribed_at_utc'] ?? null ) ) {
			return null;
		}
		$ciphertext = (string) ( $row['email_ciphertext'] ?? '' );
		if ( '' === $ciphertext ) {
			return null;
		}
		// decrypt() returns null on a key change rather than throwing, so a site
		// that rotated its key degrades to "no mail" instead of fatalling.
		$email = $this->cipher->decrypt( $ciphertext );
		return is_string( $email ) && '' !== $email ? $email : null;
	}

	public function unsubscribe( Uuid $uuid ): void {
		$wpdb = $this->wpdb;
		$wpdb->update(
			$this->table,
			array( 'unsubscribed_at_utc' => gmdate( 'Y-m-d H:i:s' ) ),
			array( 'uuid' => $uuid->value() ),
			array( '%s' ),
			array( '%s' )
		);
	}
}
