import type { ApiEnvelope } from './envelope';
import { unwrap } from './envelope';

export type AccessLevel = 'none' | 'client' | 'team' | 'manager';
export interface AccessRole { key: string; name: string; client: boolean; }
export interface AccessPerson { id: number; name: string; email: string; level: AccessLevel; viaRole: string | null; }
export interface FoundPerson { id: number; name: string; email: string; }
export type AdminChoice = 'owner' | 'default' | AccessLevel;
export interface AdministratorRow { id: number; name: string; email: string; level: 'owner' | AccessLevel; own: boolean; }
export interface Administrators { owners: boolean; recovery: boolean; default: AccessLevel; people: AdministratorRow[]; }
export interface Access { roles: AccessRole[]; people: AccessPerson[]; administrators: Administrators; }

const path = '/vifee/v1/admin/access';

export async function fetchAccess(): Promise<Access> {
  return unwrap(await window.wp.apiFetch<ApiEnvelope<Access>>({ path }));
}

export async function saveAccess(
  roles: string[],
  people: Record<number, AccessLevel>,
  administrators: Record<number, AdminChoice>,
  adminDefault: AccessLevel
): Promise<Access> {
  return unwrap(await window.wp.apiFetch<ApiEnvelope<Access>>({ path, method: 'PUT', data: { roles, people, administrators, adminDefault } }));
}

export async function searchPeople(term: string): Promise<FoundPerson[]> {
  return unwrap(await window.wp.apiFetch<ApiEnvelope<FoundPerson[]>>({ path: `${path}/users?search=${encodeURIComponent(term)}` }));
}
