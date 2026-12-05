<?php
/**
 * Normalised export filter set shared by the admin download endpoints.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Application;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use DateTimeImmutable;
use DateTimeZone;
use Vifee\Domain\WorkflowKeys;

final class ExportQuery {
	/**
	 * @param list<string> $status
	 * @param list<string> $priority
	 * @param list<string> $issueType
	 */
	public function __construct(
		public readonly array $status,
		public readonly array $priority,
		public readonly array $issueType, // phpcs:ignore WordPress.NamingConventions.ValidVariableName -- wire-format key shared with ExportService filters and the REST payload.
		public readonly string $fromUtc, // phpcs:ignore WordPress.NamingConventions.ValidVariableName -- same wire-format contract.
		public readonly string $toUtc // phpcs:ignore WordPress.NamingConventions.ValidVariableName -- same wire-format contract.
	) {}

	/**
	 * @param array<string, mixed> $params  Flat request params: status/priority/issueType as lists, from/to as Y-m-d strings.
	 * @param DateTimeZone         $site_tz Timezone the manager picked dates in.
	 */
	public static function from_request( array $params, WorkflowKeys $workflow, DateTimeZone $site_tz ): self {
		return new self(
			self::allowlist( $params['status'] ?? null, $workflow->statuses() ),
			self::allowlist( $params['priority'] ?? null, $workflow->priorities() ),
			self::allowlist( $params['issueType'] ?? null, $workflow->issue_types() ),
			self::date( self::string_param( $params, 'from' ), false, $site_tz ),
			self::date( self::string_param( $params, 'to' ), true, $site_tz )
		);
	}

	/**
	 * The exact input shape ExportService::stream_csv()/stream_json() expect.
	 *
	 * @return array{status: list<string>, priority: list<string>, issueType: list<string>, from: string, to: string}
	 */
	public function to_filters(): array {
		return array(
			'status'    => $this->status,
			'priority'  => $this->priority,
			'issueType' => $this->issueType, // phpcs:ignore WordPress.NamingConventions.ValidVariableName -- see constructor.
			'from'      => $this->fromUtc, // phpcs:ignore WordPress.NamingConventions.ValidVariableName -- see constructor.
			'to'        => $this->toUtc, // phpcs:ignore WordPress.NamingConventions.ValidVariableName -- see constructor.
		);
	}

	/**
	 * @param mixed             $values  Raw values; anything but a schema key is dropped.
	 * @param list<string>      $allowed Schema keys.
	 * @return list<string>
	 */
	private static function allowlist( $values, array $allowed ): array {
		if ( ! is_array( $values ) ) {
			return array();
		}
		return array_values( array_intersect( array_unique( array_filter( $values, 'is_string' ) ), $allowed ) );
	}

	/** @param array<string, mixed> $params */
	private static function string_param( array $params, string $key ): string {
		return isset( $params[ $key ] ) && is_string( $params[ $key ] ) ? $params[ $key ] : '';
	}

	private static function date( string $value, bool $end_of_day, DateTimeZone $site_tz ): string {
		if ( ! preg_match( '/^(\d{4})-(\d{2})-(\d{2})$/', $value, $day ) || ! checkdate( (int) $day[2], (int) $day[3], (int) $day[1] ) ) {
			return '';
		}
		$boundary = DateTimeImmutable::createFromFormat(
			'!Y-m-d H:i:s',
			$value . ( $end_of_day ? ' 23:59:59' : ' 00:00:00' ),
			$site_tz
		);
		return false === $boundary
			? ''
			: $boundary->setTimezone( new DateTimeZone( 'UTC' ) )->format( 'Y-m-d H:i:s' );
	}
}
