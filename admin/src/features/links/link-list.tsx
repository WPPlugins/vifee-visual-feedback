import { __, _n, sprintf } from '@wordpress/i18n';
import type { ReviewLink } from '../../api/review-links-gateway';
import { Button } from '../../components/ui/button';
import { EmptyState } from '../../components/ui/empty-state';
import { getLinkBadges } from './link-extensions';

export function LinkList({ links, pendingUuid, onRevoke, onDelete }: { links: ReviewLink[]; pendingUuid: string; onRevoke: (link: ReviewLink) => void; onDelete: (link: ReviewLink) => void }): JSX.Element {
  const { useState } = window.wp.element;
  const [shown, setShown] = useState(PAGE);
  if (!links.length) return <EmptyState icon="link" title={__('No links', 'vifee-visual-feedback')}>{__('Create your first link for a reviewer.', 'vifee-visual-feedback')}</EmptyState>;
  const remaining = links.length - shown;
  return <div className="vifee-admin__table-wrap"><table className="widefat vifee-admin__table"><thead><tr><th>{__('Recipient', 'vifee-visual-feedback')}</th><th>{__('Created', 'vifee-visual-feedback')}</th><th>{__('Expires', 'vifee-visual-feedback')}</th><th>{__('Created by', 'vifee-visual-feedback')}</th><th>{__('Access', 'vifee-visual-feedback')}</th><th>{__('State', 'vifee-visual-feedback')}</th><th>{__('Action', 'vifee-visual-feedback')}</th></tr></thead><tbody>{links.slice(0, shown).map((link) => <tr key={link.uuid}><td>{link.recipientName || <em>{__('Unspecified', 'vifee-visual-feedback')}</em>}</td><td><time dateTime={link.createdAt}>{date(link.createdAt)}</time></td><td>{link.expiresAt ? <time dateTime={link.expiresAt}>{date(link.expiresAt)}</time> : __('No expiry', 'vifee-visual-feedback')}</td><td>{link.createdBy.displayName}</td><td>{accessBadges(link)}</td><td><span className={`vifee-link-state vifee-link-state--${state(link)}`}>{label(link)}</span></td><td>{!link.revokedAt && state(link) !== 'expired' && <Button variant="danger" disabled={pendingUuid === link.uuid} onClick={() => onRevoke(link)}>{pendingUuid === link.uuid ? __('Revoking…', 'vifee-visual-feedback') : __('Revoke', 'vifee-visual-feedback')}</Button>}{link.revokedAt && <Button variant="danger" disabled={pendingUuid === link.uuid} onClick={() => onDelete(link)}>{pendingUuid === link.uuid ? __('Deleting…', 'vifee-visual-feedback') : __('Delete', 'vifee-visual-feedback')}</Button>}</td></tr>)}</tbody></table>{remaining > 0 && <p className="vifee-links__more"><Button variant="secondary" onClick={() => setShown(shown + PAGE)}>{sprintf(_n('Show %d more link', 'Show %d more links', Math.min(PAGE, remaining), 'vifee-visual-feedback'), Math.min(PAGE, remaining))}</Button></p>}</div>;
}
const PAGE = 50;
function state(link: ReviewLink): 'active' | 'expired' | 'revoked' { if (link.revokedAt) return 'revoked'; if (link.expiresAt && new Date(link.expiresAt).getTime() < Date.now()) return 'expired'; return 'active'; }
function label(link: ReviewLink): string { return { active: __('Active', 'vifee-visual-feedback'), expired: __('Expired', 'vifee-visual-feedback'), revoked: __('Revoked', 'vifee-visual-feedback') }[state(link)]; }
// Missing fields read as the legacy defaults (full rights, site scope), so
// rows created before rich links keep rendering sensibly.
function accessBadges(link: ReviewLink): JSX.Element {
  const view = link.canView !== false;
  const comment = link.canComment !== false;
  const mode = modeLabel(link.widgetMode);
  const scope = link.scope === 'page' ? __('Single page', 'vifee-visual-feedback') : __('Whole site', 'vifee-visual-feedback');
  return (
    <span className="vifee-link-badges">
      {!view && !comment ? <span className="vifee-link-badge">{__('No access', 'vifee-visual-feedback')}</span> : (
        <>
          {view && <span className="vifee-link-badge vifee-link-badge--right">{__('View', 'vifee-visual-feedback')}</span>}
          {comment && <span className="vifee-link-badge vifee-link-badge--right">{__('Comment', 'vifee-visual-feedback')}</span>}
        </>
      )}
      <span className={`vifee-link-badge vifee-link-badge--mode-${mode.key}`}>{mode.text}</span>
      <span className={`vifee-link-badge${link.scope === 'page' ? ' vifee-link-badge--page' : ''}`} title={link.scope === 'page' ? link.pageKey ?? undefined : undefined}>{scope}</span>
      {getLinkBadges(link).map((badge) => (
        <span key={badge.key} className="vifee-link-badge" title={badge.title}>{badge.label}</span>
      ))}
    </span>
  );
}
function modeLabel(mode: string | undefined): { key: string; text: string } {
  switch (mode) {
    case 'view': return { key: 'view', text: __('View only', 'vifee-visual-feedback') };
    case 'clean': return { key: 'clean', text: __('Hidden widget', 'vifee-visual-feedback') };
    default: return { key: 'comment', text: __('Feedback', 'vifee-visual-feedback') };
  }
}
function date(value: string): string { return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)); }
