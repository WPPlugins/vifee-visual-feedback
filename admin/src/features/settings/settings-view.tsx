import { __ } from '@wordpress/i18n';
import type { AdminSettingsPatch, AdminSettingsView } from '../../api/settings-gateway';
import { fetchSettings, saveSettings, SettingsValidationError } from '../../api/settings-gateway';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Skeleton } from '../../components/ui/skeleton';
import { Tabs } from '../../components/ui/tabs';
import { useToast } from '../../components/ui/toast';
import { apiErrorMessage } from '../../lib/labels';
import { AccessTab } from './access-tab';
import { DataTab } from './data-tab';
import { GeneralTab } from './general-tab';
import { NotificationsTab } from './notifications-tab';
import { PrivacyTab } from './privacy-tab';
import './settings.scss';

/** The writable slice of AdminSettingsView the form edits locally until Save. */
export interface SettingsDraft {
  deleteDataOnUninstall: boolean;
  mode: AdminSettingsView['notifications']['mode'];
  recipients: string;
  guestReplies: boolean;
  maskFields: boolean;
  maskText: boolean;
  autoScreenshot: boolean;
  maskSelectors: string;
}

export type SettingsDraftChange = (patch: Partial<SettingsDraft>) => void;

export function settingsDraft(view: AdminSettingsView): SettingsDraft {
  return {
    deleteDataOnUninstall: view.general.deleteDataOnUninstall,
    mode: view.notifications.mode,
    recipients: view.notifications.recipients,
    guestReplies: view.notifications.guestReplies,
    maskFields: view.privacy.maskFields,
    maskText: view.privacy.maskText,
    autoScreenshot: view.privacy.autoScreenshot,
    maskSelectors: view.privacy.maskSelectors,
  };
}

const TABS = [
  { id: 'general', label: __('General', 'vifee-visual-feedback') },
  { id: 'notifications', label: __('Notifications', 'vifee-visual-feedback') },
  { id: 'access', label: __('Access', 'vifee-visual-feedback') },
  { id: 'privacy', label: __('Privacy', 'vifee-visual-feedback') },
  { id: 'data', label: __('Data & export', 'vifee-visual-feedback') },
];

/**
 * Settings screen: four tabs over one fetched AdminSettingsView. Edits land in
 * a local draft compared against the last server state ("baseline"); Save
 * PATCHes only the fields that actually drifted, then re-baselines from the
 * response so the server's normalized values become the new truth.
 */
export function SettingsView({ onResetTours }: { onResetTours(): void }): JSX.Element {
  const { useEffect, useState } = window.wp.element;
  const { notify } = useToast();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [baseline, setBaseline] = useState<AdminSettingsView | null>(null);
  const [draft, setDraft] = useState<SettingsDraft | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  useEffect(() => {
    const controller = new AbortController();
    fetchSettings(controller.signal)
      .then((view) => {
        setBaseline(view);
        setDraft(settingsDraft(view));
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) {
          setLoadError(apiErrorMessage(reason, __('Failed to load settings.', 'vifee-visual-feedback')));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const dirty =
    baseline !== null &&
    draft !== null &&
    (draft.deleteDataOnUninstall !== baseline.general.deleteDataOnUninstall ||
      draft.mode !== baseline.notifications.mode ||
      draft.recipients !== baseline.notifications.recipients ||
      draft.guestReplies !== baseline.notifications.guestReplies ||
      draft.maskFields !== baseline.privacy.maskFields ||
      draft.maskText !== baseline.privacy.maskText ||
      draft.autoScreenshot !== baseline.privacy.autoScreenshot ||
      draft.maskSelectors !== baseline.privacy.maskSelectors);

  // Any edit invalidates previously shown field errors — they described the
  // old values, and keeping them next to changed controls would lie.
  const update = (patch: Partial<SettingsDraft>): void => {
    setFieldErrors({});
    setDraft((current) => (current === null ? current : { ...current, ...patch }));
  };

  const save = async (): Promise<void> => {
    if (baseline === null || draft === null || !dirty || saving) return;
    const patch: AdminSettingsPatch = {};
    if (draft.deleteDataOnUninstall !== baseline.general.deleteDataOnUninstall) {
      patch.general = { deleteDataOnUninstall: draft.deleteDataOnUninstall };
    }
    const notifications: Partial<AdminSettingsView['notifications']> = {};
    if (draft.mode !== baseline.notifications.mode) notifications.mode = draft.mode;
    if (draft.recipients !== baseline.notifications.recipients) notifications.recipients = draft.recipients;
    if (draft.guestReplies !== baseline.notifications.guestReplies) notifications.guestReplies = draft.guestReplies;
    if (Object.keys(notifications).length > 0) patch.notifications = notifications;
    const privacy: Partial<AdminSettingsView['privacy']> = {};
    if (draft.maskFields !== baseline.privacy.maskFields) privacy.maskFields = draft.maskFields;
    if (draft.maskText !== baseline.privacy.maskText) privacy.maskText = draft.maskText;
    if (draft.autoScreenshot !== baseline.privacy.autoScreenshot) privacy.autoScreenshot = draft.autoScreenshot;
    if (draft.maskSelectors !== baseline.privacy.maskSelectors) privacy.maskSelectors = draft.maskSelectors;
    if (Object.keys(privacy).length > 0) patch.privacy = privacy;

    setSaving(true);
    setFieldErrors({});
    try {
      const saved = await saveSettings(patch);
      setBaseline(saved);
      setDraft(settingsDraft(saved));
      notify(__('Settings saved.', 'vifee-visual-feedback'), 'success');
    } catch (reason) {
      if (reason instanceof SettingsValidationError) {
        setFieldErrors(reason.errors);
        notify(__('Some settings were not valid.', 'vifee-visual-feedback'), 'error');
      } else {
        notify(apiErrorMessage(reason, __('Failed to save settings.', 'vifee-visual-feedback')), 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="vifee-settings">
      <header className="vifee-settings__bar">
        <div>
          <h1>{__('Settings', 'vifee-visual-feedback')}</h1>
          <p>{__('Notifications, access, privacy and data options for the whole plugin.', 'vifee-visual-feedback')}</p>
        </div>
        <Button variant="primary" disabled={!dirty || saving || loading} onClick={save}>
          {saving ? __('Saving…', 'vifee-visual-feedback') : __('Save changes', 'vifee-visual-feedback')}
        </Button>
      </header>

      {loadError && (
        <div className="notice notice-error inline" role="alert">
          <p>{loadError}</p>
        </div>
      )}

      {loading ? (
        <Card className="vifee-settings__loading">
          <Skeleton lines={6} />
        </Card>
      ) : draft ? (
        <>
          <Tabs
            tabs={TABS}
            active={activeTab}
            onSelect={setActiveTab}
            ariaLabel={__('Settings sections', 'vifee-visual-feedback')}
          />
          <div className="vifee-settings__panel" role="tabpanel">
            {activeTab === 'general' && <GeneralTab onResetTours={onResetTours} />}
            {activeTab === 'notifications' && <NotificationsTab draft={draft} errors={fieldErrors} onChange={update} />}
            {activeTab === 'access' && <AccessTab />}
            {activeTab === 'privacy' && <PrivacyTab draft={draft} errors={fieldErrors} onChange={update} />}
            {activeTab === 'data' && <DataTab draft={draft} errors={fieldErrors} onChange={update} />}
          </div>
        </>
      ) : null}
    </main>
  );
}
