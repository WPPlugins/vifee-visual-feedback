import type { ChangeEvent } from 'react';
import { __ } from '@wordpress/i18n';
import type { NotificationMode } from '../../api/settings-gateway';
import { Checkbox } from '../../components/ui/checkbox';
import { Radio } from '../../components/ui/radio';
import type { SettingsDraft, SettingsDraftChange } from './settings-view';

const MODES: Array<{ value: NotificationMode; label: string; description: string }> = [
  {
    value: 'immediate',
    label: __('Immediately', 'vifee-visual-feedback'),
    description: __('Every piece of feedback sends its own email right away.', 'vifee-visual-feedback'),
  },
  {
    value: 'daily',
    label: __('Daily digest', 'vifee-visual-feedback'),
    description: __('All feedback for the day arrives in a single morning email.', 'vifee-visual-feedback'),
  },
  {
    value: 'smart',
    label: __('Smart batching', 'vifee-visual-feedback'),
    description: __('Bursts of feedback are grouped into fewer emails.', 'vifee-visual-feedback'),
  },
  {
    value: 'off',
    label: __('Off', 'vifee-visual-feedback'),
    description: __('No notification emails are sent.', 'vifee-visual-feedback'),
  },
];

export function NotificationsTab({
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
      <h2>{__('Notifications', 'vifee-visual-feedback')}</h2>
      <fieldset className="vifee-settings__modes">
        <legend>{__('Delivery mode', 'vifee-visual-feedback')}</legend>
        {MODES.map((mode) => (
          <Radio
            key={mode.value}
            name="mode"
            value={mode.value}
            checked={draft.mode === mode.value}
            invalid={errors['notifications.mode'] ? true : undefined}
            onChange={() => onChange({ mode: mode.value })}
            label={mode.label}
            description={mode.description}
          />
        ))}
      </fieldset>
      {errors['notifications.mode'] ? (
        <p className="vifee-settings__field-error" role="alert">
          {errors['notifications.mode']}
        </p>
      ) : null}

      <label className="vifee-settings__field">
        <span>{__('Recipients', 'vifee-visual-feedback')}</span>
        <textarea
          className="vifee-input"
          rows={4}
          value={draft.recipients}
          placeholder={'team@example.test\nclient@example.test'}
          aria-invalid={errors['notifications.recipients'] ? true : undefined}
          onInput={(event: ChangeEvent<HTMLTextAreaElement>) => onChange({ recipients: event.currentTarget.value })}
        />
        <span className="vifee-settings__hint">{__('One email address per line.', 'vifee-visual-feedback')}</span>
      </label>
      {errors['notifications.recipients'] ? (
        <p className="vifee-settings__field-error" role="alert">
          {errors['notifications.recipients']}
        </p>
      ) : null}

      <Checkbox
        checked={draft.guestReplies}
        onChange={(next) => onChange({ guestReplies: next })}
        label={__('Email guests about replies', 'vifee-visual-feedback')}
        description={__(
          'Reviewers without a WordPress account get new replies to their feedback by email, once they confirm their address from a one-time confirmation email.',
          'vifee-visual-feedback'
        )}
      />
    </section>
  );
}
