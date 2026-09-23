import { App } from './app';
import { ExportView } from './features/export/export-view';
import { ReviewLinks } from './features/links/review-links';
import { SettingsView } from './features/settings/settings-view';
import { AppShell } from './shell/app-shell';
import './styles/index.scss';

const root = document.getElementById('vifee-admin-root');
if (root) {
  window.wp.element.render(
    <AppShell
      views={{
        board: App,
        links: ReviewLinks,
        export: () => <ExportView />,
        settings: ({ resetTours }) => <SettingsView onResetTours={resetTours} />,
      }}
    />,
    root,
  );
}
