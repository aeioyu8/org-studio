import type { OrgTemplate, OrgData, Person } from '../types/org';
import { cloneOrgData, makePerson } from './helpers';

const people: Record<string, Person> = {
  eu1: makePerson({
    id: 'eu1', employeeId: 'EU-001', name: 'Dr. Lukas Weber', level: 'vorstand', category: 'permanent',
    department: 'Executive Board', title: 'Vorstandsvorsitzender (CEO)', gender: 'M', birthDate: '1971-03', joinDate: '2012-09-01',
    education: 'PhD', major: 'TU Munich Mechanical Engineering', location: 'Munich, DE', email: 'l.weber@rheinwerk.example',
    tags: ['Vorstand', 'DACH'],
    experience: [{ id: 'e1', period: '2020.01 - Present', description: 'Chair of the Executive Board (CEO)', isCurrent: true }],
    customFields: { contractType: 'Unbefristet (Permanent)', worksCouncil: 'No (Executive)', countryEntity: 'DE-GmbH', tariffGroup: 'AT (Außertariflich)' },
  }),
  eu2: makePerson({
    id: 'eu2', employeeId: 'EU-002', name: 'Claire Moreau', level: 'svp', category: 'permanent',
    department: 'Industrial Automation', title: 'Head of Division, Automation', gender: 'F', birthDate: '1979-07', joinDate: '2015-03-01',
    education: 'MSc', major: 'École Polytechnique', location: 'Lyon, FR', email: 'c.moreau@rheinwerk.example',
    tags: ['Matrix Lead', 'EU'],
    experience: [{ id: 'e1', period: '2021.04 - Present', description: 'Division Head — Europe Automation', isCurrent: true }],
    customFields: { contractType: 'CDI (Permanent)', worksCouncil: 'No', countryEntity: 'FR-SAS', tariffGroup: 'Cadre Dirigeant' },
  }),
  eu3: makePerson({
    id: 'eu3', employeeId: 'EU-003', name: 'Henrik Lindqvist', level: 'head', category: 'permanent',
    department: 'Sustainability & ESG', title: 'Head of ESG & Compliance', gender: 'M', birthDate: '1983-10', joinDate: '2018-08-01',
    education: 'MSc', major: 'KTH Stockholm Environmental Eng.', location: 'Stockholm, SE', email: 'h.lindqvist@rheinwerk.example',
    tags: ['CSRD', 'ESG'],
    experience: [{ id: 'e1', period: '2022.01 - Present', description: 'Head of EU CSRD & Sustainability', isCurrent: true }],
    customFields: { contractType: 'Permanent', worksCouncil: 'No', countryEntity: 'SE-AB', tariffGroup: 'Senior Band' },
  }),
  eu4: makePerson({
    id: 'eu4', employeeId: 'EU-004', name: 'Sofia Rossi', level: 'lead', category: 'permanent',
    department: 'Works Council / HR', title: 'Works Council Chair (Betriebsrat)', gender: 'F', birthDate: '1980-02', joinDate: '2011-05-01',
    education: 'MA', major: 'University of Bologna Labor Law', location: 'Munich, DE', email: 's.rossi@rheinwerk.example',
    tags: ['Works Council', 'Co-determination'],
    experience: [{ id: 'e1', period: '2019.05 - Present', description: 'Chair of European Works Council', isCurrent: true }],
    customFields: { contractType: 'Unbefristet (Permanent)', worksCouncil: 'Chair (Betriebsrat)', countryEntity: 'DE-GmbH', tariffGroup: 'IG Metall ERA 11' },
  }),
  eu5: makePerson({
    id: 'eu5', employeeId: 'EU-005', name: 'Tomasz Kowalski', level: 'specialist', category: 'fixed-term',
    department: 'Industrial Automation', title: 'PLC Systems Engineer', gender: 'M', birthDate: '1991-06', joinDate: '2024-01-15',
    education: 'MSc', major: 'Warsaw University of Technology', location: 'Warsaw, PL', email: 't.kowalski@rheinwerk.example',
    tags: ['Robotics'],
    experience: [{ id: 'e1', period: '2024.01 - Present', description: 'Robotics & PLC Integration', isCurrent: true }],
    customFields: { contractType: 'Fixed-Term (24m)', worksCouncil: 'No', countryEntity: 'PL-Sp.z o.o.', tariffGroup: 'Band 7' },
  }),
};

const baseline: OrgData = {
  rootId: 'n_ag',
  pool: ['eu5'],
  nodes: {
    n_ag: {
      id: 'n_ag', name: 'RheinWerk Mobility AG (Demo)', levelId: 'board', children: ['n_auto', 'n_esg', 'n_wc'],
      slots: [{ id: 's_ceo', role: 'Vorstand / CEO', personId: 'eu1' }], members: [], successors: [{ personId: 'eu2', readiness: 'mid' }],
    },
    n_auto: {
      id: 'n_auto', name: 'Industrial Automation Division', levelId: 'division', children: ['n_de_ops'],
      slots: [{ id: 's_auto', role: 'Head of Division', personId: 'eu2' }], members: [], successors: [], budget: 24,
    },
    n_de_ops: {
      id: 'n_de_ops', name: 'DACH Engineering Hub', levelId: 'function', children: [],
      slots: [{ id: 's_dach', role: 'Country Lead', personId: null }], members: [], successors: [], budget: 12, extraHeadcount: 9,
    },
    n_esg: {
      id: 'n_esg', name: 'Sustainability & ESG', levelId: 'function', children: [],
      slots: [{ id: 's_esg', role: 'Head of ESG', personId: 'eu3' }], members: [], successors: [], budget: 6, extraHeadcount: 4,
    },
    n_wc: {
      id: 'n_wc', name: 'Works Council & Co-Determination', levelId: 'council', children: [],
      slots: [{ id: 's_wc', role: 'Works Council Chair', personId: 'eu4' }], members: [], successors: [], excludeFromBudget: true,
    },
  },
};

const proposal = cloneOrgData(baseline);
proposal.nodes.n_de_ops.members.push({ personId: 'eu5', role: 'PLC Engineer' });
proposal.pool = [];

export const euEnterpriseTemplate: OrgTemplate = {
  id: 'eu-enterprise',
  version: '1.0',
  name: { zh: '欧洲企业（双层治理·工会·矩阵）', en: 'European Enterprise (Dual-Board & Works Council)', ja: '欧州企業（二層統治・労使協議会・マトリクス）' },
  region: { zh: '欧洲（德/法/北欧等）', en: 'Europe (DE / FR / Nordics)', ja: '欧州（独・仏・北欧）' },
  description: {
    zh: '适配欧洲跨国企业治理：执行董事会（Vorstand）、职工委员会（Works Council）独立单元、多国法人实体字段、永久合同 vs 定期合同比例监控。',
    en: 'Models European corporate governance: Executive Board (Vorstand), independent Works Council unit, country entities, tariff bands, and permanent vs fixed-term contract checks.',
    ja: '欧州企業向け。執行役員会（Vorstand）、労使協議会（Works Council）の独立枠、各国法人・労働協約等級、無期／有期契約比率に対応。',
  },
  icon: '🇪🇺',
  accentColor: '#2563eb',
  levels: [
    { id: 'board', label: { zh: '执行董事会 (Vorstand)', en: 'Executive Board', ja: '執行役員会' }, shortLabel: { zh: 'Board', en: 'Board', ja: 'Board' }, color: '#2563eb', defaultSlotRole: { zh: '董事 / CEO', en: 'Board Member', ja: '執行役員' }, allowSuccessors: true, order: 0 },
    { id: 'division', label: { zh: '事业部 (Division)', en: 'Division', ja: '事業部' }, shortLabel: { zh: 'Div', en: 'Div', ja: 'Div' }, color: '#7c3aed', defaultSlotRole: { zh: '事业部负责人', en: 'Head of Division', ja: '事業部長' }, allowSuccessors: true, showBudget: true, order: 1 },
    { id: 'function', label: { zh: '区域/职能中心', en: 'Function / Country Hub', ja: '機能・地域拠点' }, shortLabel: { zh: 'Hub', en: 'Hub', ja: 'Hub' }, color: '#0d9488', defaultSlotRole: { zh: '职能负责人', en: 'Head of Function', ja: '機能責任者' }, allowSuccessors: true, showBudget: true, order: 2 },
    { id: 'council', label: { zh: '职工委员会 (Works Council)', en: 'Works Council', ja: '労使協議会' }, shortLabel: { zh: 'WC', en: 'WC', ja: 'WC' }, color: '#f59e0b', defaultSlotRole: { zh: '主席', en: 'Chair', ja: '議長' }, order: 3 },
    { id: 'team', label: { zh: '专家团队', en: 'Team', ja: 'チーム' }, shortLabel: { zh: 'Team', en: 'Team', ja: 'Team' }, color: '#10b981', defaultSlotRole: { zh: 'Team Lead', en: 'Team Lead', ja: 'チーム長' }, order: 4 },
  ],
  ranks: [
    { id: 'vorstand', label: { zh: '董事会成员 (Vorstand)', en: 'Executive Board', ja: '執行役員' }, isManagement: true },
    { id: 'svp', label: { zh: '高级副总裁 (SVP)', en: 'SVP / Division Head', ja: 'SVP / 事業部長' }, isManagement: true },
    { id: 'head', label: { zh: '职能/国别负责人', en: 'Head of Function', ja: '機能・国別責任者' }, isManagement: true },
    { id: 'lead', label: { zh: '团队负责人 / 工会代表', en: 'Lead / Council Rep', ja: 'リード / 評議会代表' }, isManagement: true },
    { id: 'specialist', label: { zh: '专家 / 工程师', en: 'Specialist', ja: 'スペシャリスト' }, isManagement: false },
  ],
  categories: [
    { id: 'permanent', label: { zh: '无固定期限正式工', en: 'Permanent (CDI/Unbefristet)', ja: '無期雇用正社員' }, color: '#2563eb', countsTowardTotal: true },
    { id: 'fixed-term', label: { zh: '固定期限/外派合同', en: 'Fixed-Term / Agency', ja: '有期契約・派遣' }, color: '#f59e0b', countsTowardTotal: true, countsTowardRatioNumerator: true },
    { id: 'apprentice', label: { zh: '双元制学徒/实习', en: 'Apprentice / Dual Student', ja: '実習生・デュアル学生' }, color: '#10b981', countsTowardTotal: true },
  ],
  customFields: [
    { key: 'countryEntity', label: { zh: '法人实体 (国别)', en: 'Legal Entity / Country', ja: '現地法人' }, type: 'text', showInTable: true },
    { key: 'contractType', label: { zh: '合同类型', en: 'Contract Type', ja: '契約種別' }, type: 'text', showInTable: true },
    { key: 'tariffGroup', label: { zh: '集体协议薪级 (Tarif)', en: 'Tariff / Collective Band', ja: '労働協約等級' }, type: 'text' },
    { key: 'worksCouncil', label: { zh: '职工委员会角色', en: 'Works Council Role', ja: '労使協議会役割' }, type: 'text' },
  ],
  rules: {
    ratioCheck: {
      enabled: true,
      label: { zh: '定期合同占比', en: 'Fixed-Term Ratio', ja: '有期契約比率' },
      numeratorCategory: 'fixed-term',
      maxPercent: 15,
    },
    retirementAge: { enabled: true, male: 65, female: 65, defaultAge: 65, warnYears: 3 },
    spanOfControl: { minReports: 3, maxReports: 12 },
    flagOneToOne: true,
    flagEmptyUnit: true,
    budgetLabel: { zh: 'FTE 编制预算', en: 'FTE Budget', ja: 'FTE 定員' },
  },
  sampleData: {
    people,
    baselineName: { zh: '现行治理结构', en: 'Current Governance', ja: '現行組織（基準）' },
    proposalName: { zh: '2027 欧洲一体化调整案', en: '2027 EU Integration Proposal', ja: '2027 欧州統合案' },
    baseline,
    proposal,
  },
};
