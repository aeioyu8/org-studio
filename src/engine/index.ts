import type {
  OrgData,
  OrgNode,
  OrgTemplate,
  Person,
} from '../types/org';

export interface PersonPlacement {
  nodeId: string;
  kind: 'slot' | 'member';
  slotId?: string;
  role: string;
  concurrent: boolean;
}

export interface OrgIndex {
  parentOf: Record<string, string | null>;
  depthOf: Record<string, number>;
  placements: Record<string, PersonPlacement[]>;
  primaryOf: Record<string, PersonPlacement | undefined>;
  headcount: Record<string, number>;
  categoryCounts: Record<string, Record<string, number>>;
  tbdCount: Record<string, number>;
}

export function buildOrgIndex(
  data: OrgData,
  people: Record<string, Person>,
  template: OrgTemplate
): OrgIndex {
  const parentOf: Record<string, string | null> = {};
  const depthOf: Record<string, number> = {};
  const placements: Record<string, PersonPlacement[]> = {};
  const primaryOf: Record<string, PersonPlacement | undefined> = {};
  const headcount: Record<string, number> = {};
  const categoryCounts: Record<string, Record<string, number>> = {};
  const tbdCount: Record<string, number> = {};

  const visited = new Set<string>();
  const defaultCat = template.categories[0]?.id || 'core';

  function walk(nodeId: string, parentId: string | null, depth: number) {
    if (visited.has(nodeId)) return;
    const node = data.nodes[nodeId];
    if (!node) return;
    visited.add(nodeId);
    parentOf[nodeId] = parentId;
    depthOf[nodeId] = depth;

    const cats: Record<string, number> = {};
    for (const c of template.categories) cats[c.id] = 0;

    let hc = 0;
    let tbds = 0;

    const countPerson = (personId: string, concurrent: boolean) => {
      if (concurrent) return;
      const p = people[personId];
      if (!p) return;
      hc += 1;
      if (p.kind === 'tbd') {
        tbds += 1;
      }
      const catId = p.category && cats[p.category] !== undefined ? p.category : defaultCat;
      cats[catId] = (cats[catId] || 0) + 1;
    };

    for (const slot of node.slots) {
      if (!slot.personId) continue;
      const pl: PersonPlacement = {
        nodeId,
        kind: 'slot',
        slotId: slot.id,
        role: slot.role,
        concurrent: !!slot.concurrent,
      };
      placements[slot.personId] = placements[slot.personId] || [];
      placements[slot.personId].push(pl);
      if (!slot.concurrent && !primaryOf[slot.personId]) {
        primaryOf[slot.personId] = pl;
      }
      countPerson(slot.personId, !!slot.concurrent);
    }

    for (const mem of node.members) {
      const pl: PersonPlacement = {
        nodeId,
        kind: 'member',
        role: mem.role || '',
        concurrent: !!mem.concurrent,
      };
      placements[mem.personId] = placements[mem.personId] || [];
      placements[mem.personId].push(pl);
      if (!mem.concurrent && !primaryOf[mem.personId]) {
        primaryOf[mem.personId] = pl;
      }
      countPerson(mem.personId, !!mem.concurrent);
    }

    const extra = Math.max(0, Number(node.extraHeadcount) || 0);
    if (extra > 0) {
      hc += extra;
      // Extra/unlisted frontline headcount maps to second category if available (e.g., gino/staff), else first
      const extraCat =
        template.categories.find((c) => !c.countsTowardRatioNumerator)?.id || defaultCat;
      cats[extraCat] = (cats[extraCat] || 0) + extra;
    }

    for (const childId of node.children) {
      if (!data.nodes[childId] || visited.has(childId)) continue;
      walk(childId, nodeId, depth + 1);
      hc += headcount[childId] || 0;
      tbds += tbdCount[childId] || 0;
      const childCats = categoryCounts[childId] || {};
      for (const [k, v] of Object.entries(childCats)) {
        cats[k] = (cats[k] || 0) + v;
      }
    }

    headcount[nodeId] = hc;
    categoryCounts[nodeId] = cats;
    tbdCount[nodeId] = tbds;
  }

  walk(data.rootId, null, 0);

  return {
    parentOf,
    depthOf,
    placements,
    primaryOf,
    headcount,
    categoryCounts,
    tbdCount,
  };
}

export function getNodePath(data: OrgData, index: OrgIndex, nodeId: string, skipRoot = true): string {
  const names: string[] = [];
  let cur: string | null | undefined = nodeId;
  let guard = 0;
  while (cur && data.nodes[cur] && guard < 32) {
    if (skipRoot && cur === data.rootId && names.length > 0) break;
    names.unshift(data.nodes[cur].name);
    cur = index.parentOf[cur];
    guard += 1;
  }
  return names.join(' / ');
}

export function computeYearsSince(dateStr?: string, now = new Date()): number | null {
  if (!dateStr) return null;
  const m = dateStr.trim().match(/^(\d{4})(?:[-./](\d{1,2}))?(?:[-./](\d{1,2}))?/);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2] || 1) - 1;
  const d = Number(m[3] || 1);
  if (Number.isNaN(y) || y < 1900 || y > 2100) return null;
  const dt = new Date(y, mo, d);
  const diffYears = (now.getTime() - dt.getTime()) / (365.25 * 24 * 3600 * 1000);
  if (diffYears < 0) return 0;
  return Math.round(diffYears * 10) / 10;
}

export function computeAge(birthDate?: string, now = new Date()): number | null {
  const yrs = computeYearsSince(birthDate, now);
  return yrs == null ? null : Math.floor(yrs);
}

export interface OrgStats {
  totalHeadcount: number;
  unitCount: number;
  managerCount: number;
  spanOfControl: number;
  vacantSlots: Array<{ nodeId: string; slotId: string; role: string }>;
  concurrentCount: number;
  tbdCount: number;
  poolCount: number;
  budgetPlanned: number;
  budgetActual: number;
  ratioPercent: number;
  ratioOverLimit: boolean;
  ratioNumeratorCount: number;
  byCategory: Record<string, number>;
  byRank: Record<string, number>;
  byLevel: Record<string, number>;
}

export function computeOrgStats(
  data: OrgData,
  index: OrgIndex,
  people: Record<string, Person>,
  template: OrgTemplate
): OrgStats {
  const managerSet = new Set<string>();
  const vacantSlots: Array<{ nodeId: string; slotId: string; role: string }> = [];
  const byLevel: Record<string, number> = {};
  const byRank: Record<string, number> = {};
  let concurrentCount = 0;
  let unitCount = 0;
  let budgetPlanned = 0;
  let budgetActual = 0;

  // Compute budgeted nodes (topmost nodes with budget > 0 to avoid double-counting parent + child budgets)
  const budgetedVisited = new Set<string>();
  function walkBudget(nodeId: string) {
    const node = data.nodes[nodeId];
    if (!node || budgetedVisited.has(nodeId)) return;
    budgetedVisited.add(nodeId);
    if (node.budget && node.budget > 0 && !node.excludeFromBudget) {
      budgetPlanned += node.budget;
      budgetActual += index.headcount[nodeId] || 0;
      return;
    }
    for (const c of node.children) walkBudget(c);
  }
  walkBudget(data.rootId);

  for (const nodeId of Object.keys(index.parentOf)) {
    const node = data.nodes[nodeId];
    if (!node) continue;
    if (nodeId !== data.rootId) unitCount += 1;
    byLevel[node.levelId] = (byLevel[node.levelId] || 0) + 1;

    for (const slot of node.slots) {
      if (!slot.personId) {
        vacantSlots.push({ nodeId, slotId: slot.id, role: slot.role });
      } else if (slot.concurrent) {
        concurrentCount += 1;
      } else {
        managerSet.add(slot.personId);
      }
    }
    for (const mem of node.members) {
      if (mem.concurrent) concurrentCount += 1;
    }
  }

  for (const [pid, pl] of Object.entries(index.primaryOf)) {
    if (!pl) continue;
    const p = people[pid];
    if (!p || p.kind === 'tbd') continue;
    const rk = p.level || 'unranked';
    byRank[rk] = (byRank[rk] || 0) + 1;
  }

  const totalHeadcount = index.headcount[data.rootId] || 0;
  const managerCount = managerSet.size;
  const spanOfControl = managerCount > 0 ? (totalHeadcount - managerCount) / managerCount : 0;
  const byCategory = index.categoryCounts[data.rootId] || {};

  const ratioRule = template.rules.ratioCheck;
  const ratioNumeratorCount = ratioRule?.enabled
    ? byCategory[ratioRule.numeratorCategory] || 0
    : 0;
  const ratioPercent = totalHeadcount > 0 ? (ratioNumeratorCount / totalHeadcount) * 100 : 0;
  const ratioOverLimit = !!(ratioRule?.enabled && ratioPercent > ratioRule.maxPercent);

  const poolCount = data.pool.filter((pid) => {
    const p = people[pid];
    return p && p.kind !== 'tbd' && !index.primaryOf[pid];
  }).length;

  return {
    totalHeadcount,
    unitCount,
    managerCount,
    spanOfControl,
    vacantSlots,
    concurrentCount,
    tbdCount: index.tbdCount[data.rootId] || 0,
    poolCount,
    budgetPlanned,
    budgetActual,
    ratioPercent,
    ratioOverLimit,
    ratioNumeratorCount,
    byCategory,
    byRank,
    byLevel,
  };
}

export interface UnitDiff {
  kind: 'added' | 'removed' | 'modified';
  nodeId: string;
  name: string;
  detail: string;
}

export interface PersonDiff {
  kind: 'moved' | 'appointed' | 'to_pool' | 'new_hire';
  personId: string;
  personName: string;
  from: string;
  to: string;
  nodeId?: string;
}

export interface SuccessorDiff {
  kind: 'added' | 'removed';
  nodeId: string;
  nodeName: string;
  personId: string;
  personName: string;
}

export interface ScenarioDiff {
  changedNodeIds: Set<string>;
  changedPersonIds: Set<string>;
  unitDiffs: UnitDiff[];
  personDiffs: PersonDiff[];
  successorDiffs: SuccessorDiff[];
}

export function computeScenarioDiff(
  baseline: OrgData,
  baseIndex: OrgIndex,
  current: OrgData,
  curIndex: OrgIndex,
  people: Record<string, Person>
): ScenarioDiff {
  const changedNodeIds = new Set<string>();
  const changedPersonIds = new Set<string>();
  const unitDiffs: UnitDiff[] = [];
  const personDiffs: PersonDiff[] = [];
  const successorDiffs: SuccessorDiff[] = [];

  const baseIds = new Set(Object.keys(baseIndex.parentOf));
  const curIds = new Set(Object.keys(curIndex.parentOf));

  for (const id of curIds) {
    const cn = current.nodes[id];
    if (!baseIds.has(id)) {
      changedNodeIds.add(id);
      unitDiffs.push({
        kind: 'added',
        nodeId: id,
        name: cn.name,
        detail: getNodePath(current, curIndex, id),
      });
    } else {
      const bn = baseline.nodes[id];
      const diffs: string[] = [];
      if (bn.name !== cn.name) diffs.push(`${bn.name} → ${cn.name}`);
      if (bn.levelId !== cn.levelId) diffs.push(`${bn.levelId} → ${cn.levelId}`);
      if (baseIndex.parentOf[id] !== curIndex.parentOf[id]) {
        const oldP = baseIndex.parentOf[id] ? baseline.nodes[baseIndex.parentOf[id]!]?.name : '—';
        const newP = curIndex.parentOf[id] ? current.nodes[curIndex.parentOf[id]!]?.name : '—';
        diffs.push(`${oldP} → ${newP}`);
      }
      if ((bn.budget || 0) !== (cn.budget || 0)) {
        diffs.push(`Budget: ${bn.budget || 0} → ${cn.budget || 0}`);
      }
      if (diffs.length > 0) {
        changedNodeIds.add(id);
        unitDiffs.push({
          kind: 'modified',
          nodeId: id,
          name: cn.name,
          detail: diffs.join(' · '),
        });
      }
      // Compare headcount delta
      if ((baseIndex.headcount[id] || 0) !== (curIndex.headcount[id] || 0)) {
        changedNodeIds.add(id);
      }

      // Compare successors
      const bSucc = new Set((bn.successors || []).map((s) => s.personId));
      const cSucc = new Set((cn.successors || []).map((s) => s.personId));
      for (const spid of cSucc) {
        if (!bSucc.has(spid)) {
          changedNodeIds.add(id);
          successorDiffs.push({
            kind: 'added',
            nodeId: id,
            nodeName: cn.name,
            personId: spid,
            personName: people[spid]?.name || spid,
          });
        }
      }
      for (const spid of bSucc) {
        if (!cSucc.has(spid)) {
          changedNodeIds.add(id);
          successorDiffs.push({
            kind: 'removed',
            nodeId: id,
            nodeName: cn.name,
            personId: spid,
            personName: people[spid]?.name || spid,
          });
        }
      }
    }
  }

  for (const id of baseIds) {
    if (!curIds.has(id)) {
      const bn = baseline.nodes[id];
      unitDiffs.push({
        kind: 'removed',
        nodeId: id,
        name: bn.name,
        detail: getNodePath(baseline, baseIndex, id),
      });
    }
  }

  const allPids = new Set([
    ...Object.keys(baseIndex.primaryOf),
    ...Object.keys(curIndex.primaryOf),
  ]);

  const fmtPlacement = (data: OrgData, pl?: PersonPlacement) => {
    if (!pl) return '—';
    const u = data.nodes[pl.nodeId]?.name || pl.nodeId;
    return pl.role ? `${u} · ${pl.role}` : u;
  };

  for (const pid of allPids) {
    const p = people[pid];
    if (!p || p.kind === 'tbd') continue;
    const bp = baseIndex.primaryOf[pid];
    const cp = curIndex.primaryOf[pid];
    const same =
      bp?.nodeId === cp?.nodeId &&
      bp?.kind === cp?.kind &&
      (bp?.role || '') === (cp?.role || '');

    if (!same) {
      changedPersonIds.add(pid);
      if (cp?.nodeId) changedNodeIds.add(cp.nodeId);
      if (bp?.nodeId && current.nodes[bp.nodeId]) changedNodeIds.add(bp.nodeId);
      const kind: PersonDiff['kind'] = !bp
        ? 'new_hire'
        : !cp
          ? 'to_pool'
          : cp.kind === 'slot' && bp.kind !== 'slot'
            ? 'appointed'
            : 'moved';
      personDiffs.push({
        kind,
        personId: pid,
        personName: p.name,
        from: fmtPlacement(baseline, bp),
        to: fmtPlacement(current, cp),
        nodeId: cp?.nodeId || bp?.nodeId,
      });
    }
  }

  return {
    changedNodeIds,
    changedPersonIds,
    unitDiffs,
    personDiffs,
    successorDiffs,
  };
}
