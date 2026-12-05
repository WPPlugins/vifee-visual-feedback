import { __, sprintf } from '@wordpress/i18n';
import type { Access, AccessLevel, AccessPerson, AccessRole, AdminChoice, AdministratorRow, FoundPerson } from '../../api/access-gateway';
import { fetchAccess, saveAccess, searchPeople } from '../../api/access-gateway';
import { Button } from '../../components/ui/button';
import { useToast } from '../../components/ui/toast';
import { choiceOf, isLockedOwner } from './administrators';

const LEVELS: Array<{ value: AccessLevel; label: string }> = [
  { value: 'none', label: __('No access', 'vifee-visual-feedback') },
  { value: 'client', label: __('Client', 'vifee-visual-feedback') },
  { value: 'team', label: __('Team', 'vifee-visual-feedback') },
  { value: 'manager', label: __('Manager', 'vifee-visual-feedback') },
];

function LevelSelect({ value, label, onChange }: { value: AccessLevel; label: string; onChange: (level: AccessLevel) => void }): JSX.Element {
  return (
    <select className="vifee-input" aria-label={label} value={value} onChange={(event) => onChange((event.currentTarget as HTMLSelectElement).value as AccessLevel)}>
      {LEVELS.map((level) => (
        <option key={level.value} value={level.value}>
          {level.label}
        </option>
      ))}
    </select>
  );
}

function levelLabel(level: AccessLevel): string {
  return LEVELS.find((row) => row.value === level)?.label ?? level;
}

export function AccessTab(): JSX.Element {
  const { useEffect, useState } = window.wp.element;
  const toast = useToast();
  const you = window.vifeeAdminConfig.currentUser?.id ?? 0;
  const [roles, setRoles] = useState<AccessRole[]>([]);
  const [people, setPeople] = useState<AccessPerson[]>([]);
  const [admins, setAdmins] = useState<AdministratorRow[]>([]);
  const [choices, setChoices] = useState<Record<number, AdminChoice>>({});
  const [ownersChosen, setOwnersChosen] = useState(false);
  const [recovery, setRecovery] = useState(false);
  const [adminDefault, setAdminDefault] = useState<AccessLevel>('client');
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [term, setTerm] = useState('');
  const [found, setFound] = useState<FoundPerson[]>([]);
  const [newLevel, setNewLevel] = useState<AccessLevel>('client');

  const apply = (access: Access): void => {
    setRoles(access.roles);
    setPeople(access.people);
    setAdmins(access.administrators.people);
    setChoices(Object.fromEntries(access.administrators.people.map((row) => [row.id, choiceOf(row)])));
    setOwnersChosen(access.administrators.owners);
    setRecovery(access.administrators.recovery);
    setAdminDefault(access.administrators.default);
    setLoaded(true);
  };

  useEffect(() => {
    fetchAccess()
      .then(apply)
      .catch(() => toast.notify(__('Access settings could not be loaded.', 'vifee-visual-feedback'), 'error'));
  }, []);

  useEffect(() => {
    const query = term.trim();
    if (query.length < 2) {
      setFound([]);
      return undefined;
    }
    const timer = window.setTimeout(() => {
      searchPeople(query)
        .then((result) => setFound(result.filter((person) => !people.some((row) => row.id === person.id))))
        .catch(() => setFound([]));
    }, 300);
    return () => window.clearTimeout(timer);
  }, [term, people]);

  const add = (person: FoundPerson): void => {
    setPeople([...people, { ...person, level: newLevel, viaRole: null }]);
    setFound(found.filter((row) => row.id !== person.id));
  };

  const save = (): void => {
    setSaving(true);
    const levels: Record<number, AccessLevel> = {};
    people.forEach((person) => {
      levels[person.id] = person.level;
    });
    saveAccess(
      roles.filter((role) => role.client).map((role) => role.key),
      levels,
      choices,
      adminDefault
    )
      .then((access) => {
        // Lowering yourself takes Settings away: start over on the board.
        if (access.administrators.people.some((row) => row.id === you && row.level !== 'owner')) {
          window.location.hash = '#/';
          window.location.reload();
          return;
        }
        apply(access);
        toast.notify(__('Access saved.', 'vifee-visual-feedback'), 'success');
      })
      .catch((error: { message?: string; error?: { message?: string } }) =>
        toast.notify(error?.error?.message ?? error?.message ?? __('Access could not be saved.', 'vifee-visual-feedback'), 'error')
      )
      .finally(() => setSaving(false));
  };

  if (!loaded) {
    return <section className="vifee-settings__section" />;
  }

  return (
    <section className="vifee-settings__section vifee-access">
      <h2>{__('Administrators', 'vifee-visual-feedback')}</h2>
      <p className="vifee-settings__hint">
        {recovery
          ? __('Recovery mode is on: every administrator has full access until VIFEE_RECOVERY is removed from wp-config.php. The levels below apply after that.', 'vifee-visual-feedback')
          : ownersChosen
            ? __('Owners have full access, including settings and export. Other administrators get the level chosen here.', 'vifee-visual-feedback')
            : __('Every administrator owns Vifee until you give someone a lower level.', 'vifee-visual-feedback')}
      </p>
      <table className="widefat vifee-admin__table">
        <thead>
          <tr>
            <th>{__('Name', 'vifee-visual-feedback')}</th>
            <th>{__('Email', 'vifee-visual-feedback')}</th>
            <th>{__('Access', 'vifee-visual-feedback')}</th>
          </tr>
        </thead>
        <tbody>
          {admins.map((admin) => {
            const locked = isLockedOwner(admin.id, choices);
            return (
              <tr key={admin.id}>
                <td>
                  {admin.name}
                  {admin.id === you && <span className="vifee-settings__hint vifee-access__via">{__('You', 'vifee-visual-feedback')}</span>}
                </td>
                <td>{admin.email}</td>
                <td>
                  <select
                    className="vifee-input"
                    // translators: %s: person's name.
                    aria-label={sprintf(__('Access for %s', 'vifee-visual-feedback'), admin.name)}
                    value={choices[admin.id]}
                    disabled={locked}
                    title={locked ? __('At least one owner is needed.', 'vifee-visual-feedback') : undefined}
                    onChange={(event) => setChoices({ ...choices, [admin.id]: (event.currentTarget as HTMLSelectElement).value as AdminChoice })}
                  >
                    <option value="owner">{__('Owner', 'vifee-visual-feedback')}</option>
                    {/* translators: %s: access level, e.g. Client. */}
                    <option value="default">{sprintf(__('Default (%s)', 'vifee-visual-feedback'), levelLabel(adminDefault))}</option>
                    {LEVELS.map((level) => (
                      <option key={level.value} value={level.value}>
                        {level.label}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="vifee-access__default">
        <label>
          {__('Default for administrators', 'vifee-visual-feedback')}{' '}
          <LevelSelect label={__('Default for administrators', 'vifee-visual-feedback')} value={adminDefault} onChange={setAdminDefault} />
        </label>
      </p>

      <h2>{__('Roles with Client access', 'vifee-visual-feedback')}</h2>
      <p className="vifee-settings__hint">
        {__('Clients see all feedback, reply and change its status. They do not see assignments or internal notes.', 'vifee-visual-feedback')}
      </p>
      <div className="vifee-access__roles">
        {roles.map((role) => (
          <label key={role.key}>
            <input
              type="checkbox"
              checked={role.client}
              onChange={() => setRoles(roles.map((row) => (row.key === role.key ? { ...row, client: !row.client } : row)))}
            />
            {role.name}
          </label>
        ))}
      </div>

      <h2>{__('People', 'vifee-visual-feedback')}</h2>
      {people.length > 0 ? (
        <table className="widefat vifee-admin__table">
          <thead>
            <tr>
              <th>{__('Name', 'vifee-visual-feedback')}</th>
              <th>{__('Email', 'vifee-visual-feedback')}</th>
              <th>{__('Access', 'vifee-visual-feedback')}</th>
            </tr>
          </thead>
          <tbody>
            {people.map((person) => (
              <tr key={person.id}>
                <td>
                  {person.name}
                  {person.viaRole && (
                    <span className="vifee-settings__hint vifee-access__via">
                      {/* translators: %s: role name. */}
                      {sprintf(__('Client through role %s', 'vifee-visual-feedback'), person.viaRole)}
                    </span>
                  )}
                </td>
                <td>{person.email}</td>
                <td>
                  <LevelSelect
                    // translators: %s: person's name.
                    label={sprintf(__('Access for %s', 'vifee-visual-feedback'), person.name)}
                    value={person.level}
                    onChange={(level) => setPeople(people.map((row) => (row.id === person.id ? { ...row, level } : row)))}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="vifee-settings__hint">{__('No one has been added yet.', 'vifee-visual-feedback')}</p>
      )}
      <ul className="vifee-settings__hint vifee-access__levels">
        <li>{__('Client: sees all feedback, replies and changes status.', 'vifee-visual-feedback')}</li>
        <li>{__('Team: everything an administrator can do with feedback, including assignments and internal notes.', 'vifee-visual-feedback')}</li>
        <li>{__('Manager: Team, plus review links.', 'vifee-visual-feedback')}</li>
      </ul>

      <h2>{__('Add person', 'vifee-visual-feedback')}</h2>
      <div className="vifee-access__add">
        <input
          type="search"
          className="vifee-input"
          aria-label={__('Search people', 'vifee-visual-feedback')}
          placeholder={__('Name, username or email', 'vifee-visual-feedback')}
          value={term}
          onChange={(event) => setTerm((event.currentTarget as HTMLInputElement).value)}
        />
        <LevelSelect label={__('Access for the added person', 'vifee-visual-feedback')} value={newLevel} onChange={setNewLevel} />
      </div>
      {found.length > 0 && (
        <ul className="vifee-access__found">
          {found.map((person) => (
            <li key={person.id}>
              <span>
                {person.name} <span className="vifee-settings__hint">{person.email}</span>
              </span>
              <Button onClick={() => add(person)}>{__('Add', 'vifee-visual-feedback')}</Button>
            </li>
          ))}
        </ul>
      )}
      {term.trim().length >= 2 && found.length === 0 && <p className="vifee-settings__hint">{__('No one found.', 'vifee-visual-feedback')}</p>}

      <p>
        <Button variant="primary" disabled={saving} onClick={save}>
          {saving ? __('Saving…', 'vifee-visual-feedback') : __('Save access', 'vifee-visual-feedback')}
        </Button>
      </p>
    </section>
  );
}
