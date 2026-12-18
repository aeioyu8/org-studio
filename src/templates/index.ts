import type { OrgTemplate } from '../types/org';
import { jpEnterpriseTemplate } from './jp-enterprise';
import { usEnterpriseTemplate } from './us-enterprise';
import { cnSoeTemplate } from './cn-soe';
import { cnPrivateTemplate } from './cn-private';
import { euEnterpriseTemplate } from './eu-enterprise';
import { ngoTemplate } from './ngo';
import { universityTemplate } from './university';
import { governmentTemplate } from './government';

export const BUILTIN_TEMPLATES: OrgTemplate[] = [
  jpEnterpriseTemplate,
  usEnterpriseTemplate,
  cnSoeTemplate,
  cnPrivateTemplate,
  euEnterpriseTemplate,
  ngoTemplate,
  universityTemplate,
  governmentTemplate,
];

export const BUILTIN_TEMPLATE_MAP: Record<string, OrgTemplate> = Object.fromEntries(
  BUILTIN_TEMPLATES.map((tpl) => [tpl.id, tpl])
);

export function getTemplate(
  templateId: string,
  customTemplates?: Record<string, OrgTemplate>
): OrgTemplate {
  return (
    customTemplates?.[templateId] ??
    BUILTIN_TEMPLATE_MAP[templateId] ??
    jpEnterpriseTemplate
  );
}

export function validateCustomTemplate(raw: unknown): OrgTemplate {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Template JSON must be an object.');
  }
  const tpl = raw as Partial<OrgTemplate>;
  if (!tpl.id || typeof tpl.id !== 'string' || !/^[a-z0-9_-]{2,48}$/i.test(tpl.id)) {
    throw new Error('Template "id" must be 2–48 alphanumeric, dash, or underscore characters.');
  }
  if (!tpl.name || typeof tpl.name !== 'object' || (!tpl.name.en && !tpl.name.zh)) {
    throw new Error('Template "name" must provide localized strings (zh/en/ja).');
  }
  if (!Array.isArray(tpl.levels) || tpl.levels.length < 1) {
    throw new Error('Template must define at least 1 hierarchy level in "levels".');
  }
  if (!Array.isArray(tpl.categories) || tpl.categories.length < 1) {
    throw new Error('Template must define at least 1 category in "categories".');
  }
  if (!Array.isArray(tpl.ranks)) {
    throw new Error('Template must include a "ranks" array.');
  }
  if (!tpl.sampleData || !tpl.sampleData.baseline || !tpl.sampleData.baseline.rootId) {
    throw new Error('Template must include "sampleData.baseline" with a valid rootId.');
  }
  const rootId = tpl.sampleData.baseline.rootId;
  if (!tpl.sampleData.baseline.nodes || !tpl.sampleData.baseline.nodes[rootId]) {
    throw new Error(`Baseline root node "${rootId}" does not exist in sampleData.baseline.nodes.`);
  }
  return {
    version: tpl.version || '1.0',
    icon: tpl.icon || '🏢',
    accentColor: tpl.accentColor || '#3b82f6',
    region: tpl.region || { zh: '自定义', en: 'Custom', ja: 'カスタム' },
    description: tpl.description || { zh: '自定义机构模板', en: 'Custom organization template', ja: 'カスタム組織テンプレート' },
    customFields: Array.isArray(tpl.customFields) ? tpl.customFields : [],
    rules: tpl.rules || {
      spanOfControl: { minReports: 3, maxReports: 15 },
      flagOneToOne: true,
      flagEmptyUnit: true,
      budgetLabel: { zh: '目标编制', en: 'Budget', ja: '定員' },
    },
    ...tpl,
    sampleData: {
      people: tpl.sampleData.people || {},
      baselineName: tpl.sampleData.baselineName || { zh: '基线方案', en: 'Baseline', ja: '基準案' },
      proposalName: tpl.sampleData.proposalName || { zh: '调整方案', en: 'Proposal', ja: '改編案' },
      baseline: tpl.sampleData.baseline,
      proposal: tpl.sampleData.proposal || structuredClone(tpl.sampleData.baseline),
    },
  } as OrgTemplate;
}
