<?php
/**
 * Streams feedback as CSV or JSON for the export admin page.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Application;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use RuntimeException;
use Vifee\Domain\Repository\AdminFeedbackQueryRepository;
use Vifee\Domain\Repository\AttachmentRepository;
use Vifee\Domain\Uuid;

/**
 * Reads through the same manager query used by the admin list, so an export
 * can never surface a field the admin list itself would not show: no private
 * email, token hash or local numeric id. Attachments are included as URLs,
 * never as embedded binaries, so a large export stays small.
 *
 * Rows are fetched a page at a time and written to the stream immediately;
 * nothing accumulates the whole result set in memory.
 */
final class ExportService {
	private const BATCH_SIZE = 200;

	/** @var callable(string): string */
	private $attachment_url;

	/** @param callable(string): string $attachment_url Builds a download URL from an attachment UUID. */
	public function __construct(
		private readonly AdminFeedbackQueryRepository $feedback,
		private readonly AttachmentRepository $attachments,
		callable $attachment_url
	) {
		$this->attachment_url = $attachment_url;
	}

	/**
	 * @param array<string, mixed> $filters Sanitized query filters.
	 * @param resource             $stream  Writable stream.
	 */
	public function stream_csv( array $filters, $stream ): void {
		// UTF-8 BOM: Excel (the most likely consumer of this file) decodes the
		// whole sheet as ANSI unless the byte order mark is present, which
		// garbles every non-Latin comment in the export.
		fwrite( $stream, "\xEF\xBB\xBF" ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fwrite -- live php://output HTTP stream; see stream_json().
		fputcsv( $stream, array( 'UUID', 'URL', 'Status', 'Priority', 'Issue Type', 'Author', 'Content', 'Attachments', 'Created', 'Updated', 'Number' ), escape: '' );
		foreach ( $this->rows( $filters ) as $row ) {
			fputcsv(
				$stream,
				array(
					$this->csv_safe( $row['uuid'] ),
					$this->csv_safe( $row['page']['canonicalUrl'] ),
					$this->csv_safe( $row['status'] ),
					$this->csv_safe( $row['priority'] ),
					$this->csv_safe( $row['issueType'] ),
					$this->csv_safe( $row['author']['displayName'] ),
					$this->csv_safe( $row['content'] ),
					$this->csv_safe( implode( ' ', $row['attachmentUrls'] ) ),
					$this->csv_safe( $row['createdAt'] ),
					$this->csv_safe( $row['updatedAt'] ),
					(string) ( $row['number'] ?? '' ),
				),
				escape: ''
			);
		}
	}

	/**
	 * @param array<string, mixed> $filters Sanitized query filters.
	 * @param resource             $stream  Writable stream.
	 */
	public function stream_json( array $filters, $stream ): void {
		// phpcs:disable WordPress.WP.AlternativeFunctions.file_system_operations_fwrite -- $stream is the live php://output HTTP response stream (see the legacy admin-post handler), not a filesystem path; WP_Filesystem has no API for writing to an already-open stream resource.
		fwrite( $stream, "[\n" );
		$first = true;
		foreach ( $this->rows( $filters ) as $row ) {
			if ( ! $first ) {
				fwrite( $stream, ",\n" );
			}
			$first   = false;
			$encoded = wp_json_encode( $row );
			if ( false === $encoded ) {
				throw new RuntimeException( 'Feedback row could not be JSON-encoded.' );
			}
			fwrite( $stream, $encoded );
		}
		fwrite( $stream, "\n]\n" );
		// phpcs:enable WordPress.WP.AlternativeFunctions.file_system_operations_fwrite
	}

	/**
	 * A spreadsheet application evaluates a cell starting with `=`, `+`, `-`,
	 * `@` or a TAB/CR as a formula (OWASP CSV injection cheat sheet). A
	 * reviewer's own feedback content becomes a value inside a CSV a manager
	 * will very likely open in Excel, so it must never be able to run code there.
	 */
	private function csv_safe( string $value ): string {
		return 1 === preg_match( '/^[=+\-@\t\r]/', $value ) ? "'" . $value : $value;
	}

	/**
	 * @param array<string, mixed> $filters Sanitized query filters.
	 * @return iterable<array<string, mixed>>
	 */
	private function rows( array $filters ): iterable {
		$page = 1;
		// Feedback created while the export runs shifts the pages: a row met twice is written once.
		$seen = array();
		do {
			$result = $this->feedback->search(
				array_merge(
					$filters,
					array(
						'page'        => $page,
						'per_page'    => self::BATCH_SIZE,
						// An export is the record of what is stored, even for a status the current workflow no longer has.
						'stored_keys' => true,
						'uncounted'   => true,
					)
				)
			);
			$items  = $result['items'];
			if ( array() === $items ) {
				return;
			}
			$batch               = count( $items );
			$items               = array_values( array_filter( $items, static fn ( array $item ): bool => ! isset( $seen[ $item['uuid'] ] ) ) );
			$seen               += array_fill_keys( array_column( $items, 'uuid' ), true );
			$uuids               = array_map( static fn ( array $item ): Uuid => Uuid::from_string( $item['uuid'] ), $items );
			$attachments_by_item = $this->attachments->list_for_many_feedback( $uuids );
			foreach ( $items as $item ) {
				$item_attachments = $attachments_by_item[ $item['uuid'] ] ?? array();
				yield array_merge(
					$item,
					array(
						'attachmentUrls' => array_map(
							fn ( $attachment ): string => ( $this->attachment_url )( $attachment->uuid()->value() ),
							$item_attachments
						),
					)
				);
			}
			++$page;
		} while ( self::BATCH_SIZE === $batch );
	}
}
