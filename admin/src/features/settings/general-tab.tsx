import { __, sprintf } from '@wordpress/i18n';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';

export function GeneralTab({ onResetTours }: { onResetTours(): void }): JSX.Element {
  const version = window.vifeeAdminConfig.pluginVersion;
  return (
    <section className="vifee-settings__section">
      <h2>{__('Getting started', 'vifee-visual-feedback')}</h2>
      <p className="vifee-settings__hint">
        {__('Collect feedback with a review link, triage it on the board and close issues out with your team.', 'vifee-visual-feedback')}
      </p>
      <div>
        <Button variant="primary" onClick={onResetTours}>
          {__('Restart tour', 'vifee-visual-feedback')}
        </Button>
      </div>
      <Card className="vifee-settings__about">
        {window.vifeeAdminConfig.logoUrl ? <img src={window.vifeeAdminConfig.logoUrl} alt="" /> : null}
        <div>
          <strong>{window.vifeeAdminConfig.brandName ?? 'Vifee'}</strong>
          {version ? <span>{sprintf(__('Version %s', 'vifee-visual-feedback'), version)}</span> : null}
        </div>
      </Card>
    </section>
  );
}
