import { __, sprintf } from '@wordpress/i18n';
import type { Access, AccessLevel, AccessPerson, AccessRole, FoundPerson } from '../../api/access-gateway';
import { fetchAccess, saveAccess, searchPeople } from '../../api/access-gateway';
import { Button } from '../../components/ui/button';
import { useToast } from '../../components/ui/toast';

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

export function AccessTab(): JSX.Element {
  const { useEffect, useState } = window.wp.element;
  const toast = useToast();
  const [roles, setRoles] = useState<AccessRole[]>([]);
  const [people, setPeople] = useState<AccessPerson[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [term, setTerm] = useState('');
  const [found, setFound] = useState<FoundPerson[]>([]);
  const [newLevel, setNewLevel] = useState<AccessLevel>('client');

  const apply = (access: Access): void => {
    setRoles(access.roles);
    setPeople(access.people);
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
      levels
    )
      .then((access) => {
        apply(access);
        toast.notify(__('Access saved.', 'vifee-visual-feedback'), 'success');
      })
      .catch(() => toast.notify(__('Access could not be saved.', 'vifee-visual-feedback'), 'error'))
      .finally(() => setSaving(false));
  };

  if (!loaded) {
    return <section className="vifee-settings__section" />;
  }

  return (
    <section className="vifee-settings__section vifee-access">
      <h2>{__('Roles with Client access', 'vifee-visual-feedback')}</h2>
      <p className="vifee-settings__hint">
        {__('Clients see all feedback, reply and change its status. They do not see assignments or internal notes. Administrators always have full access.', 'vifee-visual-feedback')}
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
