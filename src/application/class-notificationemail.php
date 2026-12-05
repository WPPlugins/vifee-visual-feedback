<?php
/**
 * One notification rendered as both plain text and HTML.
 *
 * @package Vifee
 */

declare(strict_types=1);

namespace Vifee\Application;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Every value handed in is written by a reviewer or a site user, so the HTML
 * rendering escapes all of it and accepts a link target only when it is
 * http(s) — an `href` is the one place where notification content could
 * otherwise become executable in the reader's mail client.
 *
 * Nothing is loaded from outside the site: no web fonts, no tracking pixel;
 * the only image is a brand logo from the site's own media library.
 */
final class NotificationEmail {
	// The greys of dashboard.vifee/DESIGN.md, as in the admin panel.
	private const PRIMARY = '#1b1c20';
	private const INK     = '#2a2c31';
	private const MUTED   = '#696d75';
	private const SURFACE = '#ffffff';
	private const CANVAS  = '#f6f6f8';
	private const BORDER  = '#dcdde1';
	private const QUOTE   = '#f6f6f8';
	private const RULE    = '#c4c7cd';

	/**
	 * @param array<string, string> $meta  Label => value rows shown under the excerpt.
	 * @param list<string>          $lines Pre-formatted lines used instead of an excerpt (the digest).
	 */
	public function __construct(
		private readonly string $site_name,
		private readonly string $headline,
		private readonly string $excerpt = '',
		private readonly array $meta = array(),
		private readonly array $lines = array(),
		private readonly ?string $action_url = null,
		private readonly string $action_label = '',
		private readonly string $footer_note = '',
		private readonly ?string $footer_url = null,
		private readonly string $footer_link_label = ''
	) {}

	public function text(): string {
		$out = array( $this->headline, '' );
		if ( '' !== $this->excerpt ) {
			$out[] = $this->excerpt;
			$out[] = '';
		}
		foreach ( $this->lines as $line ) {
			$out[] = $line;
		}
		if ( array() !== $this->lines ) {
			$out[] = '';
		}
		foreach ( $this->meta as $label => $value ) {
			$out[] = $label . ': ' . $value;
		}
		if ( array() !== $this->meta ) {
			$out[] = '';
		}
		$link = $this->safe_action_url();
		if ( null !== $link ) {
			$out[] = ( '' !== $this->action_label ? $this->action_label . ': ' : '' ) . $link;
			$out[] = '';
		}
		$out[] = '—';
		$out[] = $this->site_name;
		if ( '' !== $this->footer_note ) {
			$out[] = '';
			$out[] = $this->footer_note;
		}
		$footer_link = $this->safe_url( $this->footer_url );
		if ( null !== $footer_link ) {
			$out[] = $footer_link;
		}
		return rtrim( implode( "\n", $out ) ) . "\n";
	}

	public function html( ?EmailBrand $brand = null ): string {
		$ink    = self::INK;
		$muted  = self::MUTED;
		$border = self::BORDER;

		$body = '<tr><td class="v-ink" style="padding:0 32px 4px;font:600 18px/1.45 ' . $this->font() . ';color:' . self::PRIMARY . ';">'
			. $this->escape( $this->headline ) . '</td></tr>';

		if ( '' !== $this->excerpt ) {
			$body .= '<tr><td style="padding:16px 32px 0;">'
				. '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>'
				. '<td class="v-quote v-ink" style="background:' . self::QUOTE . ';border-left:3px solid ' . self::RULE . ';border-radius:0 6px 6px 0;'
				. 'padding:14px 16px;font:400 15px/1.6 ' . $this->font() . ';color:' . $ink . ';">'
				. nl2br( $this->escape( $this->excerpt ) )
				. '</td></tr></table></td></tr>';
		}

		if ( array() !== $this->lines ) {
			$items = '';
			foreach ( $this->lines as $line ) {
				$items .= '<tr><td class="v-ink" style="padding:3px 0;font:400 15px/1.6 ' . $this->font() . ';color:' . $ink . ';">'
					. $this->escape( $line ) . '</td></tr>';
			}
			$body .= '<tr><td style="padding:16px 32px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">'
				. $items . '</table></td></tr>';
		}

		if ( array() !== $this->meta ) {
			$rows = '';
			foreach ( $this->meta as $label => $value ) {
				$rows .= '<tr>'
					. '<td class="v-muted" style="padding:5px 12px 5px 0;font:400 13px/1.5 ' . $this->font() . ';color:' . $muted . ';white-space:nowrap;vertical-align:top;">'
					. $this->escape( $label ) . '</td>'
					. '<td class="v-ink" style="padding:5px 0;font:400 13px/1.5 ' . $this->font() . ';color:' . $ink . ';word-break:break-word;">'
					. $this->escape( $value ) . '</td></tr>';
			}
			$body .= '<tr><td style="padding:20px 32px 0;"><table role="presentation" cellpadding="0" cellspacing="0" border="0">'
				. $rows . '</table></td></tr>';
		}

		$link = $this->safe_action_url();
		if ( null !== $link && '' !== $this->action_label ) {
			$body .= '<tr><td style="padding:24px 32px 0;">'
				. '<a class="v-button" href="' . $this->escape( $link ) . '" style="display:inline-block;background:' . self::PRIMARY . ';color:#ffffff;'
				. 'text-decoration:none;border-radius:8px;padding:11px 20px;font:600 14px/1 ' . $this->font() . ';">'
				. $this->escape( $this->action_label ) . '</a></td></tr>';
		}

		$footer = '<tr><td style="padding:28px 32px 0;"><div style="height:1px;background:' . $border . ';"></div></td></tr>'
			. '<tr><td class="v-muted" style="padding:16px 32px 32px;font:400 12px/1.6 ' . $this->font() . ';color:' . $muted . ';">'
			. $this->escape( $this->site_name );
		if ( '' !== $this->footer_note ) {
			$footer .= '<br>' . $this->escape( $this->footer_note );
		}
		$footer_link = $this->safe_url( $this->footer_url );
		if ( null !== $footer_link && '' !== $this->footer_link_label ) {
			$footer .= '<br><a href="' . $this->escape( $footer_link ) . '" style="color:' . $muted . ';">'
				. $this->escape( $this->footer_link_label ) . '</a>';
		}
		$footer .= '</td></tr>';

		return '<!DOCTYPE html><html><head><meta charset="utf-8">'
			. '<meta name="viewport" content="width=device-width,initial-scale=1">'
			. '<meta name="color-scheme" content="light dark">'
			. '<meta name="supported-color-schemes" content="light dark">'
			. '<style>@media (prefers-color-scheme:dark){'
			. '.v-canvas{background:#131518!important}.v-card{background:#1c1f24!important;border-color:#2c3037!important}'
			. '.v-ink{color:#e8eaed!important}.v-muted{color:#9aa1a9!important}'
			. '.v-quote{background:#23272e!important}.v-button{background:#e8eaed!important;color:#1b1c20!important}}</style></head>'
			. '<body class="v-canvas" style="margin:0;padding:0;background:' . self::CANVAS . ';">'
			. '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="v-canvas" style="background:' . self::CANVAS . ';">'
			. '<tr><td align="center" style="padding:32px 16px;">'
			. '<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" class="v-card"'
			. ' style="width:100%;max-width:600px;background:' . self::SURFACE . ';border:1px solid ' . $border . ';border-radius:12px;">'
			. $this->header( $brand )
			. $body . $footer
			. '</table></td></tr></table></body></html>';
	}

	private function header( ?EmailBrand $brand ): string {
		$open = '<tr><td class="v-ink" style="padding:28px 32px 0;font:700 14px/1 ' . $this->font() . ';color:' . self::PRIMARY . ';';
		if ( null === $brand ) {
			return $open . 'letter-spacing:.14em;text-transform:uppercase;">vifee.</td></tr>';
		}
		if ( null !== $brand->logo_url ) {
			return $open . '"><img src="' . $this->escape( $brand->logo_url ) . '" alt="' . $this->escape( $brand->name ) . '" height="' . $brand->logo_height . '" style="display:block;height:' . $brand->logo_height . 'px;width:auto;border:0;"></td></tr>';
		}
		return $open . '">' . $this->escape( $brand->name ) . '</td></tr>';
	}

	private function font(): string {
		return '-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,Helvetica,Arial,sans-serif';
	}

	private function safe_action_url(): ?string {
		return $this->safe_url( $this->action_url );
	}

	/** Only an http(s) target may become an href; anything else is dropped rather than rendered. */
	private function safe_url( ?string $url ): ?string {
		return null !== $url && 1 === preg_match( '~^https?://~i', $url ) ? $url : null;
	}

	private function escape( string $value ): string {
		return htmlspecialchars( $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8' );
	}
}
