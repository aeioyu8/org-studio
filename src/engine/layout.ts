import type { OrgData, OrgNode, OrgTemplate } from '../types/org';

export interface NodeBox {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  depth: number;
}

export interface LinkEdge {
  from: string;
  to: string;
  d: string;
}

export interface LayoutResult {
  boxes: Record<string, NodeBox>;
  edges: LinkEdge[];
  width: number;
  height: number;
}

export interface LayoutOptions {
  collapsed: Record<string, boolean>;
  maxDepth: number; // -1 for all
  showMembers: boolean;
  showSuccessors: boolean;
}

const CARD_W = 248;
const GAP_X = 28;
const GAP_Y = 54;

function estimateHeight(
  node: OrgNode,
  template: OrgTemplate,
  opts: LayoutOptions
): number {
  let h = 54; // header + padding
  const level = template.levels.find((l) => l.id === node.levelId);
  if (level?.showBudget && node.budget && node.budget > 0) {
    h += 24;
  }
  if (node.slots.length > 0) {
    h += 6 + node.slots.length * 32;
  }
  if (opts.showMembers && node.members.length > 0) {
    const rows = Math.ceil(node.members.length / 2);
    h += 8 + Math.min(rows, 4) * 26;
  } else if (node.members.length > 0) {
    h += 22;
  }
  if (node.extraHeadcount && node.extraHeadcount > 0) {
    h += 24;
  }
  if (opts.showSuccessors && level?.allowSuccessors) {
    h += 34;
  }
  if (node.children.length > 0) {
    h += 24; // collapse toggle button
  }
  return h;
}

export function computeLayout(
  data: OrgData,
  template: OrgTemplate,
  opts: LayoutOptions
): LayoutResult {
  const boxes: Record<string, NodeBox> = {};
  const edges: LinkEdge[] = [];
  const subWidth: Record<string, number> = {};
  const heights: Record<string, number> = {};
  const visibleChildren: Record<string, string[]> = {};

  const visited = new Set<string>();

  function measure(nodeId: string, depth: number): number {
    if (visited.has(nodeId)) return CARD_W;
    const node = data.nodes[nodeId];
    if (!node) return CARD_W;
    visited.add(nodeId);

    heights[nodeId] = estimateHeight(node, template, opts);

    const canExpand =
      !opts.collapsed[nodeId] &&
      (opts.maxDepth < 0 || depth < opts.maxDepth);

    const kids = canExpand
      ? node.children.filter((cid) => data.nodes[cid] && !visited.has(cid))
      : [];
    visibleChildren[nodeId] = kids;

    if (kids.length === 0) {
      subWidth[nodeId] = CARD_W;
      return CARD_W;
    }

    let totalKidsW = 0;
    for (let i = 0; i < kids.length; i++) {
      if (i > 0) totalKidsW += GAP_X;
      totalKidsW += measure(kids[i], depth + 1);
    }

    subWidth[nodeId] = Math.max(CARD_W, totalKidsW);
    return subWidth[nodeId];
  }

  const totalW = measure(data.rootId, 0);

  let maxY = 0;
  function place(nodeId: string, leftX: number, topY: number, depth: number) {
    const sw = subWidth[nodeId] || CARD_W;
    const x = leftX + (sw - CARD_W) / 2;
    const h = heights[nodeId] || 90;
    boxes[nodeId] = { id: nodeId, x, y: topY, w: CARD_W, h, depth };
    if (topY + h > maxY) maxY = topY + h;

    const kids = visibleChildren[nodeId] || [];
    if (kids.length === 0) return;

    const kidsTotalW =
      kids.reduce((acc, cid) => acc + (subWidth[cid] || CARD_W), 0) +
      Math.max(0, kids.length - 1) * GAP_X;
    let curX = leftX + (sw - kidsTotalW) / 2;
    const childY = topY + h + GAP_Y;

    for (const cid of kids) {
      const cw = subWidth[cid] || CARD_W;
      place(cid, curX, childY, depth + 1);
      const childBox = boxes[cid];
      if (childBox) {
        const px = x + CARD_W / 2;
        const py = topY + h;
        const cx = childBox.x + childBox.w / 2;
        const cy = childBox.y;
        const midY = py + (cy - py) * 0.5;
        edges.push({
          from: nodeId,
          to: cid,
          d: `M ${px} ${py} V ${midY} H ${cx} V ${cy}`,
        });
      }
      curX += cw + GAP_X;
    }
  }

  place(data.rootId, 40, 40, 0);

  return {
    boxes,
    edges,
    width: totalW + 80,
    height: maxY + 80,
  };
}
