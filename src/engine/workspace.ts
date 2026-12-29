import type { Locale, OrgTemplate, OrgWorkspaceState, Scenario } from '../types/org';
import { tl } from '../i18n';

export function buildInitialWorkspace(template: OrgTemplate, locale: Locale): OrgWorkspaceState {
  const now = Date.now();
  const baseScenario: Scenario = {
    id: 'baseline',
    name: tl(locale, template.sampleData.baselineName),
    locked: true,
    createdAt: now,
    updatedAt: now,
    data: structuredClone(template.sampleData.baseline),
  };
  const propScenario: Scenario = {
    id: 'proposal',
    name: tl(locale, template.sampleData.proposalName),
    locked: false,
    createdAt: now,
    updatedAt: now,
    data: structuredClone(template.sampleData.proposal),
  };
  return {
    schemaVersion: 2,
    templateId: template.id,
    customTemplates: {},
    scenarios: [baseScenario, propScenario],
    activeScenarioId: 'proposal',
    baselineScenarioId: 'baseline',
    people: structuredClone(template.sampleData.people),
    dirtyCount: 0,
  };
}
