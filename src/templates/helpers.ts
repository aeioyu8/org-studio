import type { OrgData, Person } from '../types/org';

export function makePerson(partial: Partial<Person> & { id: string; name: string }): Person {
  return {
    kind: 'staff',
    level: '',
    category: 'core',
    tags: [],
    experience: [],
    customFields: {},
    ...partial,
  };
}

export function cloneOrgData(data: OrgData): OrgData {
  return structuredClone(data);
}
