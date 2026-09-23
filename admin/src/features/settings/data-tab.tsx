import { __ } from '@wordpress/i18n';
import { Button } from '../../components/ui/button';
import { Toggle } from '../../components/ui/toggle';
import { navigate } from '../../shell/router';
import type { SettingsDraft, SettingsDraftChange } from './settings-view';

export function DataTab({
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
      <h2>{__('Data & export', 'vifee-visual-feedback')}</h2>
      <Toggle
        checked={draft.deleteDataOnUninstall}
        onChange={(next) => onChange({ deleteDataOnUninstall: next })}
        label={__('Delete all data on uninstall', 'vifee-visual-feedback')}
        description={__(
          'When the plugin is deleted, remove every table, option and uploaded file. Feedback is lost permanently.',
          'vifee-visual-feedback'
        )}
      />
      {errors['general.deleteDataOnUninstall'] ? (
        <p className="vifee-settings__field-error" role="alert">
          {errors['general.deleteDataOnUninstall']}
        </p>
      ) : null}
      <div className="vifee-settings__export">
        <p>{__('Download feedback, replies and attachments as CSV or JSON before uninstalling.', 'vifee-visual-feedback')}</p>
        <Button onClick={() => navigate('export')}>{__('Go to export', 'vifee-visual-feedback')}</Button>
      </div>
    </section>
  );
}
