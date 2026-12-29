import { expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { tools } from '../agent/tools';
import { BUILTIN_TEMPLATES } from '../src/templates';

const templateId = 'us-enterprise';

it.each(BUILTIN_TEMPLATES.map(t => t.id))('analyzes both scenarios of %s', id => {
  const workspace = tools.create_workspace.run({ templateId: id });
  for (const scenarioId of ['baseline', 'proposal']) {
    expect(tools.analyze_workspace.run({ workspace: { workspace }, scenarioId, locale: 'zh' }))
      .toMatchObject({ scenarioId, stats: { unitCount: expect.any(Number) } });
  }
});

it('rejects unknown IDs and cyclic trees', () => {
  expect(() => tools.create_workspace.run({ templateId: 'bad' })).toThrow(/Unknown/);
  const workspace = tools.create_workspace.run({ templateId });
  expect(() => tools.analyze_workspace.run({ workspace, scenarioId: 'bad' })).toThrow(/scenarioId/);
  const data = { rootId: 'x', nodes: { x: { id: 'x', children: ['x'] } } };
  expect(() => tools.analyze_workspace.run({
    workspace: { schemaVersion: 2, templateId, people: {}, scenarios: [{ id: 'a', data }], activeScenarioId: 'a' },
  })).toThrow(/tree/);
});

it('streams JSON through the CLI and signals invalid batches', () => {
  const run = (payload: unknown) => spawnSync(process.execPath,
    ['--import', 'tsx', 'agent/cli.ts', 'validate_resumes', '-'],
    { input: JSON.stringify({ payload }), encoding: 'utf8' });
  const ok = run(tools.sample_resumes.run({ templateId }));
  expect(ok.status).toBe(0);
  expect(JSON.parse(ok.stdout)).toMatchObject({ valid: true });
  expect(ok.stdout).not.toContain('"record"');
  expect(run({}).status).toBe(2);
}, 15000);

it('discovers tools and handles success and errors over MCP stdio', async () => {
  const client = new Client({ name: 'test', version: '1' });
  try {
    await client.connect(new StdioClientTransport({
      command: process.execPath, args: ['--import', 'tsx', 'agent/mcp.ts'],
    }));
    expect((await client.listTools()).tools.map(t => t.name).sort()).toEqual(Object.keys(tools).sort());
    const call = (id: string) => client.callTool({ name: 'create_workspace', arguments: { templateId: id } });
    expect((await call('unknown')).isError).toBe(true);
    const result = await call(templateId);
    expect(result.content).toEqual([{ type: 'text', text: expect.stringContaining('"schemaVersion":2') }]);
  } finally {
    await client.close();
  }
}, 15000);
