import type { ChangeEvent, FormEvent } from 'react';
import { __ } from '@wordpress/i18n';
import type { CreatedReviewLink, LinkOptions, LinkScope, WidgetMode } from '../../api/review-links-gateway';
import { Button } from '../../components/ui/button';
import { Checkbox } from '../../components/ui/checkbox';
import { Input } from '../../components/ui/input';
import { Radio } from '../../components/ui/radio';
import { Select } from '../../components/ui/select';
import { getLinkFormSections } from './link-extensions';
import { pageKeyFromInput } from './page-key';

export function LinkForm({
  pending,
  created,
  onCreate,
  onDismiss,
}: {
  pending: boolean;
  created: CreatedReviewLink | null;
  onCreate: (expiresAt: string | null, recipientName: string, options: LinkOptions) => void;
  onDismiss: () => void;
}): JSX.Element {
  const { useState, useEffect } = window.wp.element;
  const [expires, setExpires] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [canView, setCanView] = useState(true);
  const [canComment, setCanComment] = useState(true);
  const [mode, setMode] = useState<WidgetMode>('comment');
  const [scope, setScope] = useState<LinkScope>('site');
  const [pagePath, setPagePath] = useState('');
  const [pathInvalid, setPathInvalid] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [extensions, setExtensions] = useState<Record<string, unknown>>({});
  const extensionContext = { values: extensions, set: (key: string, value: unknown) => setExtensions((current) => ({ ...current, [key]: value })) };
  const extensionSections = getLinkFormSections(extensionContext);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // An invalid datetime-local value must degrade to "no expiry", never a
    // RangeError; the recipient name survives a failed create so the user
    // does not retype it — it is cleared only when a link is actually made.
    let expiresIso: string | null = null;
    if (expires) {
      const parsed = new Date(expires);
      expiresIso = Number.isNaN(parsed.getTime()) ? null : parsed.toISOString().replace(/\.\d{3}Z$/, 'Z');
    }
    const options: LinkOptions = { canView, canComment, widgetMode: mode, scope, extensions };
    if (scope === 'page') {
      const pageKey = pageKeyFromInput(pagePath);
      if (!pageKey) {
        setPathInvalid(true);
        return;
      }
      options.pageKey = pageKey;
    } else {
      setPathInvalid(false);
    }
    onCreate(expiresIso, recipientName.trim(), options);
  };

  useEffect(() => { if (created) setRecipientName(''); }, [created]);

  const copy = async () => {
    if (!created) return;
    try {
      await navigator.clipboard.writeText(created.url);
      setCopyError(false);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopyError(true);
    }
  };

  return (
    <section className="vifee-links__form">
      <h1>{__('New review link', 'vifee-visual-feedback')}</h1>
      <p className="vifee-links__intro">
        {__('Generate a secure link for a client or tester. The link lets them add feedback without logging in to WordPress.', 'vifee-visual-feedback')}
      </p>

      <form onSubmit={submit} data-vifee-tour="links.create-form">
        <div className="vifee-links__grid">
          <label>
            <span>{__('Recipient name (optional)', 'vifee-visual-feedback')}</span>
            <Input
              type="text"
              value={recipientName}
              placeholder={__('e.g. Jane from Acme Corp', 'vifee-visual-feedback')}
              maxLength={120}
              onInput={(event: ChangeEvent<HTMLInputElement>) => setRecipientName((event.currentTarget as HTMLInputElement).value)}
            />
          </label>
          <label>
            <span>{__('Link expiration (optional)', 'vifee-visual-feedback')}</span>
            <Input
              type="datetime-local"
              value={expires}
              onInput={(event: ChangeEvent<HTMLInputElement>) => setExpires((event.currentTarget as HTMLInputElement).value)}
            />
          </label>
          <label>
            <span>{__('Widget mode', 'vifee-visual-feedback')}</span>
            <Select aria-label={__('Widget mode', 'vifee-visual-feedback')} value={mode} onChange={(event: ChangeEvent<HTMLSelectElement>) => setMode((event.currentTarget as HTMLSelectElement).value as WidgetMode)}>
              <option value="comment">{__('Comment', 'vifee-visual-feedback')}</option>
              <option value="view">{__('View', 'vifee-visual-feedback')}</option>
              <option value="clean">{__('Hidden', 'vifee-visual-feedback')}</option>
            </Select>
          </label>
        </div>
        <div className="vifee-links__options" role="group" aria-label={__('Reviewer permissions', 'vifee-visual-feedback')}>
          <Checkbox checked={canView} onChange={setCanView} label={__('Allow viewing', 'vifee-visual-feedback')} />
          <Checkbox checked={canComment} onChange={setCanComment} label={__('Allow commenting', 'vifee-visual-feedback')} />
          <fieldset className="vifee-links__scope">
            <legend className="screen-reader-text">{__('Link scope', 'vifee-visual-feedback')}</legend>
            <Radio
              name="vifee-link-scope"
              value="site"
              checked={scope === 'site'}
              onChange={() => setScope('site')}
              label={__('Whole site', 'vifee-visual-feedback')}
            />
            <Radio
              name="vifee-link-scope"
              value="page"
              checked={scope === 'page'}
              onChange={() => setScope('page')}
              label={__('Single page', 'vifee-visual-feedback')}
            />
          </fieldset>
          {extensionSections.map((section) => (
            <div key={section.key} className="vifee-links__extension">{section.render(extensionContext)}</div>
          ))}
          <Button variant="primary" type="submit" disabled={pending} className="vifee-links__submit">
            {pending ? __('Generating…', 'vifee-visual-feedback') : __('Generate reviewer link', 'vifee-visual-feedback')}
          </Button>
        </div>
        {scope === 'page' && (
          <div className="vifee-links__page-path">
            <label htmlFor="vifee-link-page">{__('Page (URL or path)', 'vifee-visual-feedback')}</label>
            <div className="vifee-links__page-input">
              <Input
                id="vifee-link-page"
                type="text"
                value={pagePath}
                aria-invalid={pathInvalid}
                placeholder="/pricing or https://example.com/pricing"
                maxLength={2048}
                onInput={(event: ChangeEvent<HTMLInputElement>) => {
                  setPagePath((event.currentTarget as HTMLInputElement).value);
                  setPathInvalid(false);
                }}
              />
              <Button
                onClick={() => {
                  setPagePath(window.vifeeAdminConfig.homeUrl ?? '/');
                  setPathInvalid(false);
                }}
              >
                {__('Homepage', 'vifee-visual-feedback')}
              </Button>
            </div>
          </div>
        )}
        {pathInvalid && (
          <div className="notice notice-error inline" role="alert">
            <p>{__('Enter the page as a full URL or a path starting with a slash.', 'vifee-visual-feedback')}</p>
          </div>
        )}
      </form>

      {created && (
        <div className="vifee-links__created" role="status">
          <strong>{__('Done! Copy the link for the reviewer', 'vifee-visual-feedback')}</strong>
          <p>{__('For security reasons, the unique token will not be shown again after you leave this page.', 'vifee-visual-feedback')}</p>
          <div>
            <Input value={created.url} readOnly aria-label={__('Created review link', 'vifee-visual-feedback')} />
            <Button variant="primary" onClick={copy}>
              {copied ? __('✓ Copied!', 'vifee-visual-feedback') : __('Copy link', 'vifee-visual-feedback')}
            </Button>
            <Button variant="secondary" onClick={onDismiss}>
              {__('Done', 'vifee-visual-feedback')}
            </Button>
          </div>
          {copyError && (
            <div className="notice notice-error inline" role="alert">
              <p>{__('Could not copy automatically. Select the link above and copy it manually.', 'vifee-visual-feedback')}</p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
