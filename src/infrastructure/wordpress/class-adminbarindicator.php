<?php
declare(strict_types=1);

namespace Vifee\Infrastructure\WordPress;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use Closure;

/**
 * A brand-named node in the admin bar with the number of open (not archived)
 * feedback items, linking to the board. Feedback managers only.
 */
final class AdminBarIndicator {

	/** Also the node PRO 1.0.2 adds, so a site running both shows one node, not two. */
	private const NODE_ID = 'vifee-open-feedback';

	/** @param Closure(): int $open_total */
	public function __construct( private readonly Closure $open_total, private readonly string $name ) {}

	public function add_node( \WP_Admin_Bar $bar ): void {
		if ( ! current_user_can( Capabilities::READ_FEEDBACK ) ) {
			return;
		}

		try {
			$count = ( $this->open_total )();
		} catch ( \Throwable ) {
			return;
		}

		$board_url = admin_url( 'admin.php?page=vifee' );

		$bar->add_node(
			array(
				'id'    => self::NODE_ID,
				'title' => esc_html( $this->name ) . ' <span class="vifee-ab-count" style="display:inline-block;min-width:18px;height:18px;margin-left:6px;padding:0 5px;box-sizing:border-box;border-radius:9px;background:#fff;color:#1d2327;font-size:11px;font-weight:600;line-height:18px;text-align:center;vertical-align:middle">' . esc_html( number_format_i18n( $count ) ) . '</span>',
				'href'  => $board_url,
				'meta'  => array(
					/* translators: %s: number of open feedback items. */
					'title' => esc_attr( sprintf( _n( '%s open feedback item', '%s open feedback items', $count, 'vifee-visual-feedback' ), number_format_i18n( $count ) ) ),
				),
			)
		);

		$bar->add_node(
			array(
				'parent' => self::NODE_ID,
				'id'     => self::NODE_ID . '-board',
				'title'  => esc_html__( 'View feedback board', 'vifee-visual-feedback' ),
				'href'   => $board_url,
			)
		);
	}
}
