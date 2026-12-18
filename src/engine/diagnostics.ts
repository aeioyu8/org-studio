import type { DiagnosticItem, Locale, OrgData, OrgTemplate, Person } from '../types/org';
import { computeAge, getNodePath, type OrgIndex, type OrgStats } from './index';
import { tl } from '../i18n';

export function runDiagnostics(
  data: OrgData,
  index: OrgIndex,
  stats: OrgStats,
  people: Record<string, Person>,
  template: OrgTemplate,
  locale: Locale
): DiagnosticItem[] {
  const items: DiagnosticItem[] = [];
  const rules = template.rules;
  const levelMap = Object.fromEntries(template.levels.map((l) => [l.id, l]));

  const L = (zh: string, en: string, ja: string) =>
    locale === 'zh' ? zh : locale === 'ja' ? ja : en;

  // 1. Ratio check
  if (rules.ratioCheck?.enabled && stats.ratioOverLimit) {
    const label = tl(locale, rules.ratioCheck.label);
    items.push({
      id: 'ratio-over',
      group: 'ratio',
      severity: 'error',
      nodeId: data.rootId,
      title: L(
        `${label} ${stats.ratioPercent.toFixed(1)}% 超过上限 ${rules.ratioCheck.maxPercent}%`,
        `${label} (${stats.ratioPercent.toFixed(1)}%) exceeds ${rules.ratioCheck.maxPercent}% cap`,
        `${label} ${stats.ratioPercent.toFixed(1)}% が上限 ${rules.ratioCheck.maxPercent}% を超過`
      ),
      detail: L(
        `当前 ${stats.ratioNumeratorCount} / ${stats.totalHeadcount} 人`,
        `Current: ${stats.ratioNumeratorCount} of ${stats.totalHeadcount}`,
        `現在 ${stats.ratioNumeratorCount} / ${stats.totalHeadcount} 名`
      ),
    });
  }

  // 2. Per-node checks
  for (const nodeId of Object.keys(index.parentOf)) {
    const node = data.nodes[nodeId];
    if (!node) continue;
    const path = getNodePath(data, index, nodeId, false) || node.name;
    const levelDef = levelMap[node.levelId];
    const hasEx = !!(node.exceptionReason && node.exceptionReason.trim());

    // Vacancies
    for (const slot of node.slots) {
      if (!slot.personId) {
        items.push({
          id: `vac-${nodeId}-${slot.id}`,
          group: 'vacancy',
          severity: 'error',
          nodeId,
          title: L(
            `${path} · 「${slot.role}」空缺`,
            `${path} · "${slot.role}" is vacant`,
            `${path}・ポスト「${slot.role}」が欠員`
          ),
        });
      }
    }

    // Budget over/under
    if (node.budget && node.budget > 0 && !node.excludeFromBudget) {
      const actual = index.headcount[nodeId] || 0;
      if (actual > node.budget) {
        items.push({
          id: `budget-over-${nodeId}`,
          group: 'budget',
          severity: 'warning',
          nodeId,
          title: L(
            `${node.name} 超编 ${actual - node.budget} 人（实配 ${actual} / ${tl(locale, rules.budgetLabel)} ${node.budget}）`,
            `${node.name} is over budget by ${actual - node.budget} (${actual} / ${node.budget})`,
            `${node.name}：定員超過 +${actual - node.budget}（実人数 ${actual} / 定員 ${node.budget}）`
          ),
        });
      }
    }

    // 1:1 reporting line
    if (rules.flagOneToOne && nodeId !== data.rootId && node.children.length === 1) {
      items.push({
        id: `1to1-${nodeId}`,
        group: 'structure',
        severity: hasEx ? 'info' : 'warning',
        nodeId,
        title: L(
          `${node.name}：1:1 单线汇报（仅下设 1 个子机构）`,
          `${node.name}: 1:1 reporting layer (only 1 sub-unit)`,
          `${node.name}：1:1 報告ライン（下位組織が1つのみ）`
        ),
        detail: hasEx
          ? L(`已登记例外理由：${node.exceptionReason}`, `Exception noted: ${node.exceptionReason}`, `例外理由：${node.exceptionReason}`)
          : L('建议合并/扁平化，或在机构详情中填写例外说明', 'Consider flattening or add an exception rationale in Inspector.', '統合・フラット化を検討するか、詳細パネルで例外理由を記入してください'),
      });
    }

    // Empty unit
    if (rules.flagEmptyUnit && nodeId !== data.rootId && (index.headcount[nodeId] || 0) === 0 && node.members.length === 0) {
      items.push({
        id: `empty-${nodeId}`,
        group: 'structure',
        severity: 'warning',
        nodeId,
        title: L(
          `${node.name}：当前无在岗人员`,
          `${node.name}: unit has 0 headcount`,
          `${node.name}：所属人員が 0 名です`
        ),
      });
    }

    // Span of control
    if (rules.spanOfControl && nodeId !== data.rootId) {
      const leaders = node.slots.filter((s) => s.personId).length;
      const directReports = node.children.length + node.members.filter((m) => !m.concurrent).length + (node.extraHeadcount || 0);
      if (leaders > 0 && directReports > rules.spanOfControl.maxReports * leaders) {
        items.push({
          id: `span-high-${nodeId}`,
          group: 'span',
          severity: hasEx ? 'info' : 'warning',
          nodeId,
          title: L(
            `${node.name}：管理幅度过宽（人均直管 ${Math.round(directReports / leaders)} > 上限 ${rules.spanOfControl.maxReports}）`,
            `${node.name}: wide span of control (${Math.round(directReports / leaders)} > ${rules.spanOfControl.maxReports})`,
            `${node.name}：管理スパン過大（1名あたり ${Math.round(directReports / leaders)} > 上限 ${rules.spanOfControl.maxReports}）`
          ),
        });
      }
    }

    // Succession & Retirement alerts
    const incumbents = node.slots.filter((s) => s.personId && !s.concurrent);
    if (rules.retirementAge?.enabled) {
      for (const slot of incumbents) {
        const p = people[slot.personId!];
        if (!p || p.kind === 'tbd') continue;
        const age = computeAge(p.birthDate);
        if (age == null) continue;
        const retAge =
          p.gender === 'F'
            ? rules.retirementAge.female
            : p.gender === 'M'
              ? rules.retirementAge.male
              : rules.retirementAge.defaultAge;
        const left = retAge - age;
        if (left <= rules.retirementAge.warnYears) {
          const hasSucc = node.successors.length > 0;
          items.push({
            id: `ret-${nodeId}-${p.id}`,
            group: 'retirement',
            severity: hasSucc ? 'info' : left <= 1 ? 'error' : 'warning',
            nodeId,
            personId: p.id,
            title: L(
              `${p.name}（${node.name} · ${slot.role}）距退休约 ${Math.max(0, left)} 年`,
              `${p.name} (${node.name} · ${slot.role}) is within ${Math.max(0, left)} yr(s) of retirement`,
              `${p.name}（${node.name}・${slot.role}）定年まで約 ${Math.max(0, left)} 年`
            ),
            detail: hasSucc
              ? L(`已指定 ${node.successors.length} 名继任者`, `${node.successors.length} successor(s) designated`, `後継者 ${node.successors.length} 名指定済`)
              : L('尚未指定继任者，建议尽快规划接班人', 'No successor designated yet.', '後継者が未指定です'),
          });
        }
      }
    }

    if (levelDef?.allowSuccessors && incumbents.length > 0 && node.successors.length === 0) {
      items.push({
        id: `nosucc-${nodeId}`,
        group: 'succession',
        severity: 'info',
        nodeId,
        title: L(
          `${node.name}：尚未指定继任者`,
          `${node.name}: no successor assigned`,
          `${node.name}：後継者未設定`
        ),
      });
    }
  }

  // Sort: error -> warning -> info
  const order: Record<DiagnosticItem['severity'], number> = { error: 0, warning: 1, info: 2 };
  items.sort((a, b) => order[a.severity] - order[b.severity]);
  return items;
}
