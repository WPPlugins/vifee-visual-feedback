import type { AdminChoice, AdministratorRow } from '../../api/access-gateway';

export function choiceOf(row: AdministratorRow): AdminChoice {
  if (row.level === 'owner') return 'owner';
  return row.own ? row.level : 'default';
}

/** The last owner cannot be lowered: the server refuses it too. */
export function isLockedOwner(id: number, choices: Record<number, AdminChoice>): boolean {
  const owners = Object.keys(choices).filter((key) => choices[Number(key)] === 'owner');
  return owners.length === 1 && Number(owners[0]) === id;
}
