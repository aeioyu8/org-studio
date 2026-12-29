import { z } from 'zod';
import { BUILTIN_TEMPLATES } from '../src/templates';
import { buildOrgIndex, computeOrgStats } from '../src/engine';
import { runDiagnostics } from '../src/engine/diagnostics';
import { buildInitialWorkspace } from '../src/engine/workspace';
import { validateResumePayload, buildSampleResumePayload } from '../src/engine/resumeImport';
import type { OrgWorkspaceState } from '../src/types/org';

function template(id: string) {
  const match = BUILTIN_TEMPLATES.find(t => t.id === id);
  if (!match) throw new Error('Unknown templateId. Run list_templates for built-in IDs.');
  return match;
}

const locale = z.enum(['en', 'zh', 'ja']).default('en');
const templateId = z.string().describe('Built-in ID from list_templates');
const jsonObject = z.record(z.unknown());

function tool<S extends z.ZodRawShape>(
  description: string, shape: S, execute: (args: z.output<z.ZodObject<S>>) => unknown
) {
  const inputSchema = z.object(shape).strict();
  return { description, inputSchema, run: (args: unknown) => execute(inputSchema.parse(args)) };
}

export const tools = {
  list_templates: tool('List built-in IDs and localized names.', {}, () =>
    BUILTIN_TEMPLATES.map(({ id, name, region }) => ({ id, name, region }))),
  create_workspace: tool('Create a restorable v2 workspace with synthetic data.',
    { templateId, locale }, args => buildInitialWorkspace(template(args.templateId), args.locale)),
  sample_resumes: tool('Generate an example resume import batch.',
    { templateId }, args => buildSampleResumePayload(template(args.templateId))),
  validate_resumes: tool('Check a resume batch and flag duplicates against optional workspace people.',
    { payload: jsonObject, people: z.record(z.object({ id: z.string(), name: z.string(), employeeId: z.string().optional() })).optional() }, args => {
      const result = validateResumePayload(args.payload, args.people ?? {});
      return { ...result, items: result.items.map(({ status, existingPersonId }) => ({ status, existingPersonId })) };
    }),
  analyze_workspace: tool('Compute statistics and diagnostics for a built-in template workspace or backup.',
    { workspace: jsonObject, scenarioId: z.string().optional(), locale }, args => {
      const raw = args.workspace.workspace ?? args.workspace;
      const ws = raw as OrgWorkspaceState;
      if (ws.schemaVersion !== 2 || !Array.isArray(ws.scenarios) || !jsonObject.safeParse(ws.people).success)
        throw new Error('Expected an OrgStudio v2 workspace.');
      const tpl = template(ws.templateId);
      const scenario = ws.scenarios.find(s => s.id === (args.scenarioId ?? ws.activeScenarioId));
      if (!scenario) throw new Error('Unknown scenarioId.');
      const { data } = scenario;
      // Reject cycles and disconnected units before walking parent paths.
      const seen = new Set<string>();
      const pending = [data.rootId];
      while (pending.length) {
        const id = pending.pop()!;
        const node = data.nodes[id];
        if (seen.has(id) || !Object.hasOwn(data.nodes, id) || node.id !== id || !Array.isArray(node.children))
          throw new Error('Invalid organization tree.');
        seen.add(id);
        pending.push(...node.children);
      }
      if (seen.size !== Object.keys(data.nodes).length) throw new Error('Disconnected units.');
      const index = buildOrgIndex(data, ws.people, tpl);
      const stats = computeOrgStats(data, index, ws.people, tpl);
      return { scenarioId: scenario.id, stats,
        diagnostics: runDiagnostics(data, index, stats, ws.people, tpl, args.locale) };
    }),
};
