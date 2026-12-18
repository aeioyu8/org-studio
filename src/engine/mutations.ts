import type {
  Locale,
  OrgData,
  OrgNode,
  OrgSlot,
  OrgTemplate,
  Person,
  SuccessionReadiness,
} from '../types/org';
import { tl } from '../i18n';

export function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function findParentId(data: OrgData, nodeId: string): string | null {
  for (const [id, n] of Object.entries(data.nodes)) {
    if (n.children.includes(nodeId)) return id;
  }
  return null;
}

function isDescendant(data: OrgData, ancestorId: string, candidateId: string): boolean {
  const stack = [...(data.nodes[ancestorId]?.children || [])];
  const seen = new Set<string>();
  while (stack.length) {
    const cur = stack.pop()!;
    if (cur === candidateId) return true;
    if (seen.has(cur)) continue;
    seen.add(cur);
    const n = data.nodes[cur];
    if (n) stack.push(...n.children);
  }
  return false;
}

export function removePrimaryPlacement(data: OrgData, personId: string): { nodeId: string; kind: 'slot' | 'member'; slotId?: string } | null {
  for (const node of Object.values(data.nodes)) {
    for (const slot of node.slots) {
      if (slot.personId === personId && !slot.concurrent) {
        slot.personId = null;
        return { nodeId: node.id, kind: 'slot', slotId: slot.id };
      }
    }
    const idx = node.members.findIndex((m) => m.personId === personId && !m.concurrent);
    if (idx >= 0) {
      node.members.splice(idx, 1);
      return { nodeId: node.id, kind: 'member' };
    }
  }
  return null;
}

export function removeAllPlacements(data: OrgData, personId: string): void {
  for (const node of Object.values(data.nodes)) {
    for (const slot of node.slots) {
      if (slot.personId === personId) slot.personId = null;
    }
    node.members = node.members.filter((m) => m.personId !== personId);
    node.successors = node.successors.filter((s) => s.personId !== personId);
  }
  data.pool = data.pool.filter((id) => id !== personId);
}

export function addChildNode(
  data: OrgData,
  parentId: string,
  template: OrgTemplate,
  locale: Locale
): { data: OrgData; newNodeId: string } {
  const next = structuredClone(data);
  const parent = next.nodes[parentId];
  if (!parent) return { data, newNodeId: '' };

  const parentLevelIdx = template.levels.findIndex((l) => l.id === parent.levelId);
  const nextLevel =
    template.levels[Math.min(parentLevelIdx + 1, template.levels.length - 1)] ||
    template.levels[template.levels.length - 1];

  const newNodeId = uid('n');
  const newNode: OrgNode = {
    id: newNodeId,
    name: `${tl(locale, nextLevel.label)} ${parent.children.length + 1}`,
    levelId: nextLevel.id,
    children: [],
    slots: [
      {
        id: uid('s'),
        role: tl(locale, nextLevel.defaultSlotRole),
        personId: null,
      },
    ],
    members: [],
    successors: [],
    isNew: true,
  };

  next.nodes[newNodeId] = newNode;
  parent.children.push(newNodeId);
  return { data: next, newNodeId };
}

export function updateNode(
  data: OrgData,
  nodeId: string,
  patch: Partial<OrgNode>
): OrgData {
  if (!data.nodes[nodeId]) return data;
  const next = structuredClone(data);
  next.nodes[nodeId] = { ...next.nodes[nodeId], ...patch };
  return next;
}

export function deleteNode(data: OrgData, nodeId: string): OrgData {
  if (nodeId === data.rootId || !data.nodes[nodeId]) return data;
  const next = structuredClone(data);
  const node = next.nodes[nodeId];
  const parentId = findParentId(next, nodeId);

  if (parentId && next.nodes[parentId]) {
    const parent = next.nodes[parentId];
    const idx = parent.children.indexOf(nodeId);
    if (idx >= 0) {
      parent.children.splice(idx, 1, ...node.children);
    }
  }

  // Move primary incumbents & members into pool
  const displaced: string[] = [];
  for (const s of node.slots) {
    if (s.personId && !s.concurrent) displaced.push(s.personId);
  }
  for (const m of node.members) {
    if (!m.concurrent) displaced.push(m.personId);
  }
  for (const pid of displaced) {
    if (!next.pool.includes(pid)) next.pool.push(pid);
  }

  delete next.nodes[nodeId];
  return next;
}

export function moveNode(
  data: OrgData,
  srcId: string,
  tgtId: string,
  zone: 'into' | 'before' | 'after'
): OrgData {
  if (srcId === data.rootId || srcId === tgtId) return data;
  if (!data.nodes[srcId] || !data.nodes[tgtId]) return data;
  if (isDescendant(data, srcId, tgtId)) return data;

  const next = structuredClone(data);
  const oldParentId = findParentId(next, srcId);
  if (oldParentId && next.nodes[oldParentId]) {
    next.nodes[oldParentId].children = next.nodes[oldParentId].children.filter((c) => c !== srcId);
  }

  if (zone === 'into') {
    next.nodes[tgtId].children.push(srcId);
  } else {
    const tgtParentId = findParentId(next, tgtId);
    if (!tgtParentId || !next.nodes[tgtParentId]) return data;
    const arr = next.nodes[tgtParentId].children;
    const idx = arr.indexOf(tgtId);
    arr.splice(zone === 'before' ? idx : idx + 1, 0, srcId);
  }

  return next;
}

export function mergeNodes(data: OrgData, srcId: string, tgtId: string): OrgData {
  if (srcId === data.rootId || srcId === tgtId) return data;
  if (!data.nodes[srcId] || !data.nodes[tgtId]) return data;
  if (isDescendant(data, srcId, tgtId)) return data;

  const next = structuredClone(data);
  const src = next.nodes[srcId];
  const tgt = next.nodes[tgtId];

  const oldParentId = findParentId(next, srcId);
  if (oldParentId && next.nodes[oldParentId]) {
    next.nodes[oldParentId].children = next.nodes[oldParentId].children.filter((c) => c !== srcId);
  }

  // Move children
  tgt.children.push(...src.children);

  // Move primary slot incumbents as members in target
  for (const s of src.slots) {
    if (s.personId && !s.concurrent) {
      if (!tgt.members.some((m) => m.personId === s.personId)) {
        tgt.members.push({ personId: s.personId, role: s.role });
      }
    }
  }

  // Move members
  for (const m of src.members) {
    if (!tgt.members.some((x) => x.personId === m.personId)) {
      tgt.members.push(m);
    }
  }

  // Move successors
  for (const sc of src.successors) {
    if (!tgt.successors.some((x) => x.personId === sc.personId)) {
      tgt.successors.push(sc);
    }
  }

  // Sum extra headcount & budget
  tgt.extraHeadcount = (tgt.extraHeadcount || 0) + (src.extraHeadcount || 0);
  if (src.budget) {
    tgt.budget = (tgt.budget || 0) + src.budget;
  }

  delete next.nodes[srcId];
  return next;
}

export function addSlot(data: OrgData, nodeId: string, role: string): OrgData {
  if (!data.nodes[nodeId]) return data;
  const next = structuredClone(data);
  next.nodes[nodeId].slots.push({
    id: uid('s'),
    role: role.trim() || 'Lead',
    personId: null,
  });
  return next;
}

export function updateSlot(
  data: OrgData,
  nodeId: string,
  slotId: string,
  patch: Partial<OrgSlot>
): OrgData {
  const next = structuredClone(data);
  const node = next.nodes[nodeId];
  if (!node) return data;
  const slot = node.slots.find((s) => s.id === slotId);
  if (!slot) return data;
  Object.assign(slot, patch);
  return next;
}

export function deleteSlot(data: OrgData, nodeId: string, slotId: string): OrgData {
  const next = structuredClone(data);
  const node = next.nodes[nodeId];
  if (!node) return data;
  const idx = node.slots.findIndex((s) => s.id === slotId);
  if (idx < 0) return data;
  const [removed] = node.slots.splice(idx, 1);
  if (removed.personId && !removed.concurrent && !next.pool.includes(removed.personId)) {
    next.pool.push(removed.personId);
  }
  return next;
}

export function assignPersonToSlot(
  data: OrgData,
  nodeId: string,
  slotId: string,
  personId: string,
  mode: 'move' | 'concurrent' | 'swap' = 'move'
): OrgData {
  const next = structuredClone(data);
  const node = next.nodes[nodeId];
  if (!node) return data;
  const targetSlot = node.slots.find((s) => s.id === slotId);
  if (!targetSlot) return data;
  if (targetSlot.personId === personId && mode !== 'concurrent') return data;

  const displacedPid = targetSlot.personId && !targetSlot.concurrent ? targetSlot.personId : null;

  if (mode === 'concurrent') {
    if (displacedPid && displacedPid !== personId && !next.pool.includes(displacedPid)) {
      next.pool.push(displacedPid);
    }
    targetSlot.personId = personId;
    targetSlot.concurrent = true;
    return next;
  }

  const prev = removePrimaryPlacement(next, personId);
  next.pool = next.pool.filter((id) => id !== personId);

  if (mode === 'swap' && displacedPid && prev && prev.kind === 'slot' && prev.slotId) {
    const prevNode = next.nodes[prev.nodeId];
    const prevSlot = prevNode?.slots.find((s) => s.id === prev.slotId);
    if (prevSlot) {
      prevSlot.personId = displacedPid;
      prevSlot.concurrent = false;
    }
  } else if (displacedPid && displacedPid !== personId) {
    if (!next.pool.includes(displacedPid)) next.pool.push(displacedPid);
  }

  targetSlot.personId = personId;
  targetSlot.concurrent = false;
  return next;
}

export function assignPersonAsMember(
  data: OrgData,
  nodeId: string,
  personId: string,
  role = '',
  concurrent = false
): OrgData {
  const next = structuredClone(data);
  const node = next.nodes[nodeId];
  if (!node) return data;

  if (!concurrent) {
    removePrimaryPlacement(next, personId);
    next.pool = next.pool.filter((id) => id !== personId);
  }

  const existing = node.members.find((m) => m.personId === personId);
  if (existing) {
    existing.concurrent = concurrent;
    if (role) existing.role = role;
  } else {
    node.members.push({ personId, role, concurrent });
  }
  return next;
}

export function movePersonToPool(data: OrgData, personId: string): OrgData {
  const next = structuredClone(data);
  removePrimaryPlacement(next, personId);
  if (!next.pool.includes(personId)) {
    next.pool.push(personId);
  }
  return next;
}

export function addSuccessor(
  data: OrgData,
  nodeId: string,
  personId: string,
  readiness: SuccessionReadiness = 'mid'
): OrgData {
  const next = structuredClone(data);
  const node = next.nodes[nodeId];
  if (!node) return data;
  if (node.successors.some((s) => s.personId === personId)) return data;
  node.successors.push({ personId, readiness });
  return next;
}

export function removeSuccessor(data: OrgData, nodeId: string, personId: string): OrgData {
  const next = structuredClone(data);
  const node = next.nodes[nodeId];
  if (!node) return data;
  node.successors = node.successors.filter((s) => s.personId !== personId);
  return next;
}

export function updateSuccessorReadiness(
  data: OrgData,
  nodeId: string,
  personId: string,
  readiness: SuccessionReadiness
): OrgData {
  const next = structuredClone(data);
  const node = next.nodes[nodeId];
  if (!node) return data;
  const item = node.successors.find((s) => s.personId === personId);
  if (item) item.readiness = readiness;
  return next;
}

export function fillTbdWithPerson(
  data: OrgData,
  tbdId: string,
  personId: string
): OrgData {
  const next = structuredClone(data);
  // Find where TBD is placed
  let placed = false;
  for (const node of Object.values(next.nodes)) {
    for (const slot of node.slots) {
      if (slot.personId === tbdId) {
        removePrimaryPlacement(next, personId);
        next.pool = next.pool.filter((id) => id !== personId);
        slot.personId = personId;
        slot.concurrent = false;
        placed = true;
      }
    }
    const memIdx = node.members.findIndex((m) => m.personId === tbdId);
    if (memIdx >= 0) {
      const role = node.members[memIdx].role || '';
      removePrimaryPlacement(next, personId);
      next.pool = next.pool.filter((id) => id !== personId);
      node.members[memIdx] = { personId, role, concurrent: false };
      placed = true;
    }
  }
  if (placed) {
    next.pool = next.pool.filter((id) => id !== tbdId);
  }
  return next;
}

export function createEmptyPerson(
  template: OrgTemplate,
  kind: 'staff' | 'tbd' = 'staff',
  name = ''
): Person {
  return {
    id: uid(kind === 'tbd' ? 'tbd' : 'p'),
    name,
    kind,
    level: template.ranks[template.ranks.length - 1]?.id || '',
    category: template.categories[0]?.id || 'core',
    tags: kind === 'tbd' ? ['TBD'] : [],
    experience: [],
    customFields: {},
  };
}
