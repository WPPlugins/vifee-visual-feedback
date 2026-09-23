import { __, sprintf } from '@wordpress/i18n';
import { Avatar } from '../../components/ui/avatar';

/**
 * Read-only roster: managers are WordPress users carrying the plugin
 * capability; membership is managed with WP roles/capabilities, not here.
 */
export function AccessTab(): JSX.Element {
  const managers = window.vifeeAdminConfig.users;
  return (
    <section className="vifee-settings__section">
      <h2>{__('Access', 'vifee-visual-feedback')}</h2>
      <p className="vifee-settings__hint">
        {sprintf(
          __('Everyone with the %1$s capability can open this panel and manage feedback. Grant it through WordPress roles.', 'vifee-visual-feedback'),
          'manage_vifee_feedback'
        )}
      </p>
      {managers.length > 0 ? (
        <ul className="vifee-settings__managers">
          {managers.map((user) => (
            <li key={user.id}>
              <Avatar name={user.name} initials={user.initials} />
              <span>{user.name}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="vifee-settings__hint">{__('No managers were found for this site.', 'vifee-visual-feedback')}</p>
      )}
    </section>
  );
}
