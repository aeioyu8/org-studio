import type {
  DiagnosticItem,
  Locale,
  OrgData,
  OrgTemplate,
  OrgWorkspaceState,
  Person,
  Scenario,
} from '../types/org';
import { computeAge, computeYearsSince, getNodePath, type OrgIndex, type OrgStats, type ScenarioDiff } from './index';
import { tl } from '../i18n';

function escHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function csvCell(val: unknown): string {
  const s = String(val ?? '');
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function triggerDownload(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export function exportChangesCsv(diff: ScenarioDiff, locale: Locale): string {
  const L = (zh: string, en: string, ja: string) =>
    locale === 'zh' ? zh : locale === 'ja' ? ja : en;

  const rows: string[][] = [
    [L('类型', 'Type', '区分'), L('变动类别', 'Action', '変更種別'), L('对象', 'Subject', '対象'), L('变更前', 'Before', '変更前'), L('变更后 / 说明', 'After / Detail', '変更後・詳細')],
  ];

  for (const u of diff.unitDiffs) {
    rows.push([L('机构', 'Unit', '組織'), u.kind, u.name, '', u.detail]);
  }
  for (const p of diff.personDiffs) {
    rows.push([L('人员', 'Person', '人員'), p.kind, p.personName, p.from, p.to]);
  }
  for (const s of diff.successorDiffs) {
    rows.push([L('继任者', 'Successor', '後継者'), s.kind, s.personName, '', s.nodeName]);
  }

  return '\uFEFF' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n');
}

export function exportDirectoryCsv(
  people: Record<string, Person>,
  data: OrgData,
  index: OrgIndex,
  template: OrgTemplate,
  locale: Locale
): string {
  const rankMap = Object.fromEntries(template.ranks.map((r) => [r.id, tl(locale, r.label)]));
  const catMap = Object.fromEntries(template.categories.map((c) => [c.id, tl(locale, c.label)]));

  const headers = [
    'Employee ID',
    'Name',
    'English Name',
    'Rank',
    'Category',
    'Org Unit',
    'Role',
    'Gender',
    'Birth Date',
    'Age',
    'Join Date',
    'Tenure (yrs)',
    'Education',
    'Major',
    'Location',
    'Email',
    'Phone',
    'Certifications',
    'Awards',
    ...template.customFields.map((cf) => tl(locale, cf.label)),
  ];

  const rows: string[][] = [headers];
  for (const p of Object.values(people)) {
    if (p.kind === 'tbd') continue;
    const pl = index.primaryOf[p.id];
    const unitName = pl ? getNodePath(data, index, pl.nodeId) : 'Unassigned';
    const age = computeAge(p.birthDate);
    const tenure = computeYearsSince(p.joinDate);
    rows.push([
      p.employeeId || '',
      p.name,
      p.englishName || '',
      rankMap[p.level] || p.level,
      catMap[p.category] || p.category,
      unitName,
      pl?.role || p.title || '',
      p.gender || '',
      p.birthDate || '',
      age != null ? String(age) : '',
      p.joinDate || '',
      tenure != null ? String(tenure) : '',
      p.education || '',
      p.major || '',
      p.location || '',
      p.email || '',
      p.phone || '',
      p.certifications || '',
      p.awards || '',
      ...template.customFields.map((cf) => p.customFields[cf.key] || ''),
    ]);
  }

  return '\uFEFF' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n');
}

export function exportStandardJson(
  workspace: OrgWorkspaceState,
  scenario: Scenario,
  index: OrgIndex,
  template: OrgTemplate
): string {
  const units = Object.keys(index.parentOf).map((id) => {
    const n = scenario.data.nodes[id];
    return {
      id: n.id,
      name: n.name,
      levelId: n.levelId,
      parentId: index.parentOf[id],
      budget: n.budget ?? null,
      actualHeadcount: index.headcount[id] || 0,
      extraHeadcount: n.extraHeadcount || 0,
      notes: n.notes || '',
    };
  });

  const assignments: Array<{
    personId: string;
    employeeId?: string;
    personName: string;
    unitId: string;
    kind: string;
    role: string;
    concurrent: boolean;
  }> = [];

  for (const [pid, list] of Object.entries(index.placements)) {
    const p = workspace.people[pid];
    if (!p) continue;
    for (const pl of list) {
      assignments.push({
        personId: pid,
        employeeId: p.employeeId,
        personName: p.name,
        unitId: pl.nodeId,
        kind: pl.kind,
        role: pl.role,
        concurrent: pl.concurrent,
      });
    }
  }

  return JSON.stringify(
    {
      schemaVersion: 'orgstudio-standard-1.0',
      exportedAt: new Date().toISOString(),
      templateId: template.id,
      scenario: { id: scenario.id, name: scenario.name },
      units,
      people: Object.values(workspace.people),
      assignments,
    },
    null,
    2
  );
}

export function buildProposalHtml(
  scenario: Scenario,
  stats: OrgStats,
  baseStats: OrgStats,
  diff: ScenarioDiff,
  diagnostics: DiagnosticItem[],
  people: Record<string, Person>,
  index: OrgIndex,
  template: OrgTemplate,
  locale: Locale
): string {
  const L = (zh: string, en: string, ja: string) =>
    locale === 'zh' ? zh : locale === 'ja' ? ja : en;

  const renderTree = (nodeId: string, depth: number): string => {
    const n = scenario.data.nodes[nodeId];
    if (!n) return '';
    const slots = n.slots
      .map((s) => `${escHtml(s.role)}: ${s.personId ? escHtml(people[s.personId]?.name || s.personId) : '<i>Vacant</i>'}${s.concurrent ? ' (Dual)' : ''}`)
      .join(' · ');
    const kids = n.children.map((c) => renderTree(c, depth + 1)).join('');
    return `<div style="margin-left:${depth * 18}px;padding:4px 0;border-bottom:1px dashed #e2e8f0">
      <strong>${escHtml(n.name)}</strong> (${index.headcount[nodeId] || 0}${n.budget ? ` / ${n.budget}` : ''})
      ${slots ? `<span style="color:#475569;margin-left:8px">${slots}</span>` : ''}
    </div>${kids}`;
  };

  return `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8" />
<title>${escHtml(scenario.name)} — OrgStudio Proposal</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #0f172a; max-width: 960px; margin: 24px auto; padding: 0 20px; line-height: 1.6; }
  h1 { font-size: 22px; margin-bottom: 4px; }
  .meta { color: #64748b; font-size: 13px; margin-bottom: 20px; }
  .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 20px; }
  .kpi { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px 12px; }
  .kpi small { color: #64748b; display: block; font-size: 12px; }
  .kpi b { font-size: 20px; }
  table { width: 100%; border-collapse: collapse; margin: 12px 0 20px; font-size: 13px; }
  th, td { border: 1px solid #cbd5e1; padding: 6px 10px; text-align: left; }
  th { background: #f1f5f9; }
  .badge { display: inline-block; padding: 1px 6px; border-radius: 4px; font-size: 11px; font-weight: 600; }
  .err { background: #fee2e2; color: #b91c1c; }
  .warn { background: #fef3c7; color: #92400e; }
  .info { background: #e0f2fe; color: #0369a1; }
  @media print { button.no-print { display: none; } }
</style>
</head>
<body>
  <div style="display:flex;justify-content:space-between;align-items:center">
    <h1>${escHtml(scenario.name)}</h1>
    <button class="no-print" onclick="window.print()" style="padding:6px 14px;cursor:pointer">${L('打印 / 另存为 PDF', 'Print / Save PDF', '印刷 / PDF 保存')}</button>
  </div>
  <div class="meta">${escHtml(tl(locale, template.name))} · ${new Date().toLocaleDateString()}</div>
  <div class="kpis">
    <div class="kpi"><small>${L('总人数', 'Total Headcount', '総人数')}</small><b>${stats.totalHeadcount}</b> <small>(${L('基线', 'Base', '基準')}: ${baseStats.totalHeadcount})</small></div>
    <div class="kpi"><small>${L('管理者 / 幅度', 'Leaders / Span', '管理職・スパン')}</small><b>${stats.managerCount}</b> <small>(1:${stats.spanOfControl.toFixed(1)})</small></div>
    <div class="kpi"><small>${L('空缺岗位', 'Vacancies', '欠員')}</small><b>${stats.vacantSlots.length}</b></div>
    <div class="kpi"><small>${L('机构数', 'Units', '組織数')}</small><b>${stats.unitCount}</b></div>
  </div>
  <h2>${L('一、机构与人员变动明细', '1. Restructuring Changes', '1. 組織・人員の変更明細')}</h2>
  ${
    diff.unitDiffs.length + diff.personDiffs.length === 0
      ? `<p style="color:#64748b">${L('与基线一致，无变动。', 'No changes compared to baseline.', '基準案からの変更はありません。')}</p>`
      : `<table><thead><tr><th>${L('类型', 'Type', '区分')}</th><th>${L('对象', 'Subject', '対象')}</th><th>${L('变更前', 'From', '変更前')}</th><th>${L('变更后', 'To', '変更後')}</th></tr></thead><tbody>
        ${diff.unitDiffs.map((u) => `<tr><td>Unit (${escHtml(u.kind)})</td><td>${escHtml(u.name)}</td><td>—</td><td>${escHtml(u.detail)}</td></tr>`).join('')}
        ${diff.personDiffs.map((p) => `<tr><td>Person (${escHtml(p.kind)})</td><td>${escHtml(p.personName)}</td><td>${escHtml(p.from)}</td><td>${escHtml(p.to)}</td></tr>`).join('')}
      </tbody></table>`
  }
  <h2>${L('二、规则诊断摘要', '2. Governance & Rule Diagnostics', '2. ルール点検結果')}</h2>
  ${
    diagnostics.length === 0
      ? `<p style="color:#15803d">${L('全部规则检查通过。', 'All checks passed.', 'すべてのルール点検をクリアしました。')}</p>`
      : `<ul>${diagnostics.map((d) => `<li><span class="badge ${d.severity === 'error' ? 'err' : d.severity === 'warning' ? 'warn' : 'info'}">${d.severity.toUpperCase()}</span> ${escHtml(d.title)}${d.detail ? ` — ${escHtml(d.detail)}` : ''}</li>`).join('')}</ul>`
  }
  <h2>${L('三、调整后组织结构总览', '3. Proposed Organization Outline', '3. 改編後の組織構造一覧')}</h2>
  ${renderTree(scenario.data.rootId, 0)}
</body>
</html>`;
}
