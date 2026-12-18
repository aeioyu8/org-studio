import { describe, expect, it } from 'vitest';
import { jpEnterpriseTemplate } from '../src/templates/jp-enterprise';
import { buildOrgIndex, computeOrgStats, computeScenarioDiff, getNodePath } from '../src/engine';
import { runDiagnostics } from '../src/engine/diagnostics';
import { computeLayout } from '../src/engine/layout';
import * as M from '../src/engine/mutations';

describe('OrgStudio Core Engine', () => {
  const tpl = jpEnterpriseTemplate;
  const people = tpl.sampleData.people;
  const baseline = tpl.sampleData.baseline;

  it('does not double-count concurrent slot incumbents in headcount', () => {
    const idx = buildOrgIndex(baseline, people, tpl);
    // jp1 is GM in n_co (primary) and concurrent Dept Head in n_adm
    expect(idx.placements.jp1.length).toBe(2);
    expect(idx.primaryOf.jp1?.nodeId).toBe('n_co');
    // n_adm has jp1 (concurrent=true -> 0) + n_hr (jp4 -> 1)
    expect(idx.headcount.n_adm).toBe(1);
    // Root node path should return root unit name instead of empty string
    expect(getNodePath(baseline, idx, baseline.rootId)).toBe(baseline.nodes[baseline.rootId].name);
  });

  it('supports adding, moving, merging, and deleting nodes safely', () => {
    const added = M.addChildNode(baseline, 'n_qa', tpl, 'zh');
    expect(added.newNodeId).toBeTruthy();
    expect(added.data.nodes.n_qa.children).toContain(added.newNodeId);

    const moved = M.moveNode(added.data, added.newNodeId, 'n_adm', 'into');
    expect(moved.nodes.n_adm.children).toContain(added.newNodeId);
    expect(moved.nodes.n_qa.children).not.toContain(added.newNodeId);

    const merged = M.mergeNodes(moved, 'n_pe', 'n_asm');
    expect(merged.nodes.n_pe).toBeUndefined();
    expect(merged.nodes.n_asm.members.some((m) => m.personId === 'jp5')).toBe(true);

    const deleted = M.deleteNode(merged, added.newNodeId);
    expect(deleted.nodes[added.newNodeId]).toBeUndefined();
  });

  it('supports slot assignment modes: move, concurrent, and swap', () => {
    // Move jp4 from n_hr to n_qtech's vacant slot
    const moved = M.assignPersonToSlot(baseline, 'n_qtech', 's_qt', 'jp4', 'move');
    expect(moved.nodes.n_qtech.slots[0].personId).toBe('jp4');
    expect(moved.nodes.n_hr.slots[0].personId).toBeNull();

    // Concurrent keeps original slot intact
    const con = M.assignPersonToSlot(baseline, 'n_qtech', 's_qt', 'jp4', 'concurrent');
    expect(con.nodes.n_qtech.slots[0].personId).toBe('jp4');
    expect(con.nodes.n_qtech.slots[0].concurrent).toBe(true);
    expect(con.nodes.n_hr.slots[0].personId).toBe('jp4');

    // Swap jp2 (n_mfg) and jp3 (n_qa)
    const swapped = M.assignPersonToSlot(baseline, 'n_qa', 's_qa', 'jp2', 'swap');
    expect(swapped.nodes.n_qa.slots[0].personId).toBe('jp2');
    expect(swapped.nodes.n_mfg.slots[0].personId).toBe('jp3');
  });

  it('computes scenario diff, diagnostics, and layout cleanly', () => {
    const baseIdx = buildOrgIndex(baseline, people, tpl);
    const propIdx = buildOrgIndex(tpl.sampleData.proposal, people, tpl);
    const diff = computeScenarioDiff(baseline, baseIdx, tpl.sampleData.proposal, propIdx, people);
    expect(diff.personDiffs.length).toBeGreaterThan(0);

    const stats = computeOrgStats(baseline, baseIdx, people, tpl);
    const diags = runDiagnostics(baseline, baseIdx, stats, people, tpl, 'en');
    // Baseline has a vacant slot in n_qtech
    expect(diags.some((d) => d.group === 'vacancy')).toBe(true);

    const layout = computeLayout(baseline, tpl, {
      collapsed: {},
      maxDepth: -1,
      showMembers: true,
      showSuccessors: true,
    });
    expect(Object.keys(layout.boxes).length).toBe(Object.keys(baseline.nodes).length);
    expect(layout.edges.length).toBe(Object.keys(baseline.nodes).length - 1);
  });
});
