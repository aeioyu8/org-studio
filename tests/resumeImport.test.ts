import { describe, expect, it } from 'vitest';
import { usEnterpriseTemplate } from '../src/templates/us-enterprise';
import {
  buildSampleResumePayload,
  resumeRecordToPerson,
  validateResumePayload,
} from '../src/engine/resumeImport';

describe('Resume JSON Import (v1 & v2)', () => {
  const tpl = usEnterpriseTemplate;

  it('validates generated v2 sample payload and maps customFields cleanly', () => {
    const sample = buildSampleResumePayload(tpl);
    const res = validateResumePayload(sample, tpl.sampleData.people);
    expect(res.valid).toBe(true);
    expect(res.schemaVersion).toBe('2.0');
    expect(res.items).toHaveLength(1);
    expect(res.items[0].status).toBe('new');

    const person = resumeRecordToPerson(res.items[0].record, tpl);
    expect(person.name).toBe('Alex Morgan');
    expect(person.employeeId).toBe('IMP-2026-001');
    expect(person.experience).toHaveLength(2);
    expect(person.customFields.track).toBe('Management');
  });

  it('remains backward-compatible with legacy org-resume-v1 payloads', () => {
    const v1 = {
      schemaVersion: '1.0',
      people: [
        {
          employeeId: 'LEGACY-01',
          name: 'Taylor Swift-Test',
          department: 'Engineering',
          title: 'Principal Engineer',
          joinDate: '2022-05',
          experience: [{ period: '2022-05 - Present', description: 'Built cloud platform' }],
        },
      ],
    };
    const res = validateResumePayload(v1, tpl.sampleData.people);
    expect(res.valid).toBe(true);
    expect(res.schemaVersion).toBe('1.0');
  });

  it('flags duplicate employeeIds and invalid dates', () => {
    const dup = {
      schemaVersion: '2.0',
      people: [
        { employeeId: 'US-1001', name: 'Elena Clone' },
        { employeeId: 'IMP-999', name: 'Elena Vance' },
      ],
    };
    const res = validateResumePayload(dup, tpl.sampleData.people);
    expect(res.valid).toBe(true);
    expect(res.items[0].status).toBe('duplicate_id');
    expect(res.items[1].status).toBe('same_name');

    const badDate = {
      schemaVersion: '2.0',
      people: [{ employeeId: 'BAD-1', name: 'Test', joinDate: '2022年5月' }],
    };
    const badRes = validateResumePayload(badDate, {});
    expect(badRes.valid).toBe(false);
    expect(badRes.errors[0]).toContain('joinDate');
  });
});
