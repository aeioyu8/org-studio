import { describe, expect, it } from 'vitest';
import { BUILTIN_TEMPLATES, validateCustomTemplate } from '../src/templates';
import { buildOrgIndex, computeOrgStats } from '../src/engine';

describe('Organization Templates', () => {
  it('ships all 8 built-in country & organization templates with valid structure', () => {
    expect(BUILTIN_TEMPLATES).toHaveLength(8);
    const ids = new Set(BUILTIN_TEMPLATES.map((t) => t.id));
    expect(ids).toEqual(
      new Set([
        'jp-enterprise',
        'us-enterprise',
        'cn-soe',
        'cn-private',
        'eu-enterprise',
        'ngo',
        'university',
        'government',
      ])
    );

    for (const tpl of BUILTIN_TEMPLATES) {
      expect(tpl.levels.length).toBeGreaterThanOrEqual(3);
      expect(tpl.ranks.length).toBeGreaterThanOrEqual(4);
      expect(tpl.categories.length).toBeGreaterThanOrEqual(2);
      expect(tpl.customFields.length).toBeGreaterThanOrEqual(2);

      const { baseline, proposal, people } = tpl.sampleData;
      expect(baseline.nodes[baseline.rootId]).toBeDefined();
      expect(proposal.nodes[proposal.rootId]).toBeDefined();

      const idx = buildOrgIndex(baseline, people, tpl);
      const stats = computeOrgStats(baseline, idx, people, tpl);
      expect(stats.totalHeadcount).toBeGreaterThan(0);
      expect(stats.unitCount).toBeGreaterThan(0);
    }
  });

  it('validates custom JSON templates and rejects malformed ones', () => {
    const valid = validateCustomTemplate({
      id: 'startup-custom',
      name: { zh: '初创公司', en: 'Startup', ja: 'スタートアップ' },
      levels: [
        {
          id: 'co',
          label: { zh: '公司', en: 'Company', ja: '会社' },
          shortLabel: { zh: 'HQ', en: 'HQ', ja: 'HQ' },
          color: '#3b82f6',
          defaultSlotRole: { zh: 'CEO', en: 'CEO', ja: 'CEO' },
          order: 0,
        },
      ],
      ranks: [{ id: 'exec', label: { zh: '高管', en: 'Exec', ja: '役員' }, isManagement: true }],
      categories: [{ id: 'core', label: { zh: '全职', en: 'FTE', ja: '正社員' }, color: '#3b82f6', countsTowardTotal: true }],
      sampleData: {
        people: {},
        baseline: {
          rootId: 'r1',
          pool: [],
          nodes: { r1: { id: 'r1', name: 'Acme', levelId: 'co', children: [], slots: [], members: [], successors: [] } },
        },
      },
    });
    expect(valid.id).toBe('startup-custom');
    expect(() => validateCustomTemplate({ id: 'x' })).toThrow();
  });
});
