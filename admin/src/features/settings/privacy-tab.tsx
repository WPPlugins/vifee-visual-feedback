import type { ChangeEvent } from 'react';
import { __ } from '@wordpress/i18n';
import { Checkbox } from '../../components/ui/checkbox';
import type { SettingsDraft, SettingsDraftChange } from './settings-view';

export function PrivacyTab({
  draft,
  errors,
  onChange,
}: {
  draft: SettingsDraft;
  errors: Record<string, string>;
  onChange: SettingsDraftChange;
}): JSX.Element {
  return (
    <section className="vifee-settings__section">
      <h2>{__('Screenshots', 'vifee-visual-feedback')}</h2>
      <Checkbox
        checked={draft.autoScreenshot}
        onChange={(next) => onChange({ autoScreenshot: next })}
        label={__('Attach a screenshot to every new comment', 'vifee-visual-feedback')}
        description={__(
          'The visible part of the page is captured when the reviewer places a pin. They see it under the comment and can remove it before sending.',
          'vifee-visual-feedback'
        )}
      />
      <p className="vifee-settings__hint">
        {__(
          'Everything below is hidden in the reviewer’s browser, before a screenshot is sent. Passwords and elements with the data-vifee-mask attribute are always hidden.',
          'vifee-visual-feedback'
        )}
      </p>

      <Checkbox
        checked={draft.maskFields}
        onChange={(next) => onChange({ maskFields: next })}
        label={__('Hide form fields', 'vifee-visual-feedback')}
        description={__('Values typed into inputs, text areas and dropdowns are covered.', 'vifee-visual-feedback')}
      />
      <Checkbox
        checked={draft.maskText}
        onChange={(next) => onChange({ maskText: next })}
        label={__('Hide all page text', 'vifee-visual-feedback')}
        description={__(
          'For sites with personal data everywhere: every character becomes a dot, while layout and images stay.',
          'vifee-visual-feedback'
        )}
      />

      <label className="vifee-settings__field">
        <span>{__('Also hide these elements', 'vifee-visual-feedback')}</span>
        <textarea
          className="vifee-input"
          rows={4}
          value={draft.maskSelectors}
          placeholder={'.account-details\n#order-summary'}
          aria-invalid={errors['privacy.maskSelectors'] ? true : undefined}
          onInput={(event: ChangeEvent<HTMLTextAreaElement>) => onChange({ maskSelectors: event.currentTarget.value })}
        />
        <span className="vifee-settings__hint">{__('CSS selectors, one per line.', 'vifee-visual-feedback')}</span>
      </label>
      {errors['privacy.maskSelectors'] ? (
        <p className="vifee-settings__field-error" role="alert">
          {errors['privacy.maskSelectors']}
        </p>
      ) : null}
    </section>
  );
}
