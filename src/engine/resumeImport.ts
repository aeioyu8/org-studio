import type { OrgTemplate, Person } from '../types/org';
import type {
  ResumeBatchPayload,
  ResumePreviewItem,
  ResumeRecordInput,
  ResumeValidationResult,
} from '../types/resume';
import { uid } from './mutations';

const DATE_RE = /^\d{4}-(0[1-9]|1[0-2])(?:-(0[1-9]|[12]\d|3[01]))?$/;

type ResumeIdentity = Pick<Person, 'id' | 'name' | 'employeeId'>;

export function validateResumePayload(
  raw: unknown,
  existingPeople: Record<string, ResumeIdentity>
): ResumeValidationResult {
  const errors: string[] = [];
  const items: ResumePreviewItem[] = [];

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, errors: ['Root JSON must be an object with schemaVersion and people.'], items };
  }

  const obj = raw as Record<string, unknown>;
  const sv = obj.schemaVersion;
  if (sv !== '1.0' && sv !== '2.0') {
    errors.push('schemaVersion must be "1.0" or "2.0".');
  }

  if (!Array.isArray(obj.people) || obj.people.length === 0) {
    errors.push('"people" must be a non-empty array (1–500 records).');
    return { valid: false, errors, items };
  }
  if (obj.people.length > 500) {
    errors.push('Maximum 500 people per import batch.');
  }

  const existingByEmpId = new Map<string, ResumeIdentity>();
  const existingByName = new Map<string, ResumeIdentity>();
  for (const p of Object.values(existingPeople)) {
    if (p.employeeId) existingByEmpId.set(p.employeeId.trim(), p);
    if (p.name) existingByName.set(p.name.trim(), p);
  }

  const seenBatchIds = new Set<string>();

  obj.people.forEach((entry, idx) => {
    const row = idx + 1;
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      errors.push(`Row ${row}: record must be an object.`);
      return;
    }
    const r = entry as Record<string, unknown>;

    if (typeof r.employeeId !== 'string' || !r.employeeId.trim() || r.employeeId.length > 120) {
      errors.push(`Row ${row}: "employeeId" is required (1–120 chars).`);
    }
    if (typeof r.name !== 'string' || !r.name.trim() || r.name.length > 120) {
      errors.push(`Row ${row}: "name" is required (1–120 chars).`);
    }

    const empId = typeof r.employeeId === 'string' ? r.employeeId.trim() : '';
    const name = typeof r.name === 'string' ? r.name.trim() : '';

    if (empId) {
      if (seenBatchIds.has(empId)) {
        errors.push(`Row ${row}: duplicate employeeId "${empId}" inside the same file.`);
      }
      seenBatchIds.add(empId);
    }

    for (const dateField of ['joinDate', 'birthDate'] as const) {
      const val = r[dateField];
      if (val != null && val !== '') {
        if (typeof val !== 'string' || !DATE_RE.test(val.trim())) {
          errors.push(`Row ${row}: "${dateField}" must be YYYY-MM or YYYY-MM-DD.`);
        }
      }
    }

    if (r.experience != null) {
      if (!Array.isArray(r.experience) || r.experience.length > 100) {
        errors.push(`Row ${row}: "experience" must be an array of at most 100 items.`);
      } else {
        r.experience.forEach((ex, eIdx) => {
          if (
            !ex ||
            typeof ex !== 'object' ||
            typeof (ex as Record<string, unknown>).period !== 'string' ||
            typeof (ex as Record<string, unknown>).description !== 'string'
          ) {
            errors.push(`Row ${row}, experience #${eIdx + 1}: must have string "period" and "description".`);
          }
        });
      }
    }

    if (r.customFields != null && (typeof r.customFields !== 'object' || Array.isArray(r.customFields))) {
      errors.push(`Row ${row}: "customFields" must be a key-value object.`);
    }

    const rec = entry as ResumeRecordInput;
    const dupId = empId ? existingByEmpId.get(empId) : undefined;
    const sameName = !dupId && name ? existingByName.get(name) : undefined;

    items.push({
      record: rec,
      status: dupId ? 'duplicate_id' : sameName ? 'same_name' : 'new',
      existingPersonId: dupId?.id || sameName?.id,
    });
  });

  return {
    valid: errors.length === 0,
    schemaVersion: sv === '1.0' || sv === '2.0' ? sv : undefined,
    errors,
    items,
  };
}

export function resumeRecordToPerson(
  record: ResumeRecordInput,
  template: OrgTemplate
): Person {
  const matchedRank =
    template.ranks.find(
      (rk) =>
        rk.id === record.level ||
        rk.label.zh === record.level ||
        rk.label.en === record.level ||
        rk.label.ja === record.level
    )?.id ||
    record.level ||
    template.ranks[template.ranks.length - 1]?.id ||
    '';

  const matchedCat =
    template.categories.find(
      (c) =>
        c.id === record.category ||
        c.label.zh === record.category ||
        c.label.en === record.category ||
        c.label.ja === record.category
    )?.id ||
    template.categories[0]?.id ||
    'core';

  const customFields: Record<string, string> = {};
  if (record.customFields) {
    for (const [k, v] of Object.entries(record.customFields)) {
      if (v != null) customFields[k] = String(v);
    }
  }

  return {
    id: uid('ai'),
    employeeId: record.employeeId.trim(),
    name: record.name.trim(),
    englishName: record.englishName?.trim() || '',
    kind: 'staff',
    level: matchedRank,
    category: matchedCat,
    department: record.department?.trim() || '',
    title: record.title?.trim() || '',
    gender: record.gender || '',
    birthDate: record.birthDate?.trim() || '',
    joinDate: record.joinDate?.trim() || '',
    education: record.education?.trim() || '',
    major: record.major?.trim() || '',
    location: record.location?.trim() || '',
    email: record.email?.trim() || '',
    phone: record.phone?.trim() || '',
    photo: record.photo || '',
    tags: Array.isArray(record.tags) ? record.tags.map((x) => String(x).trim()).filter(Boolean) : ['Resume Import'],
    certifications: record.certifications?.trim() || '',
    awards: record.awards?.trim() || '',
    notes: record.notes?.trim() || '',
    source: record.source?.trim() || 'org-resume-import Skill',
    experience: (record.experience || []).map((ex) => ({
      id: uid('exp'),
      period: ex.period.trim(),
      description: ex.description.trim(),
      isCurrent: !!ex.isCurrent || /至今|present|現在|现在/i.test(ex.period),
    })),
    customFields,
  };
}

export function buildSampleResumePayload(template: OrgTemplate): ResumeBatchPayload {
  const customSample: Record<string, string> = {};
  for (const cf of template.customFields) {
    customSample[cf.key] = cf.options?.[0]?.value || '';
  }
  return {
    schemaVersion: '2.0',
    templateId: template.id,
    generatedAt: new Date().toISOString(),
    people: [
      {
        employeeId: 'IMP-2026-001',
        name: 'Alex Morgan',
        englishName: 'Alex Morgan',
        department: 'Engineering',
        title: 'Senior Systems Architect',
        level: template.ranks[Math.min(2, template.ranks.length - 1)]?.id || '',
        category: template.categories[0]?.id || '',
        gender: 'M',
        birthDate: '1988-06',
        joinDate: '2026-01-15',
        education: 'MSc',
        major: 'Computer Science',
        location: 'Singapore',
        email: 'alex.morgan@example.com',
        phone: '+65-8000-0101',
        tags: ['Cloud', 'Leadership'],
        certifications: 'AWS Solutions Architect Professional, PMP',
        awards: '2025 Engineering Excellence Award',
        source: 'Resume_Alex_Morgan.pdf',
        notes: 'Parsed via org-resume-import Skill',
        experience: [
          { period: '2022.03 - Present', description: 'Principal Engineer — Cloud Platform Architecture', isCurrent: true },
          { period: '2018.07 - 2022.02', description: 'Senior Software Engineer — Distributed Storage' },
        ],
        customFields: customSample,
      },
    ],
  };
}
