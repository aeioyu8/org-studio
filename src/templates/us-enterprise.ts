import type { OrgTemplate, OrgData, Person } from '../types/org';
import { cloneOrgData, makePerson } from './helpers';

const people: Record<string, Person> = {
  us1: makePerson({
    id: 'us1', employeeId: 'US-1001', name: 'Elena Vance', level: 'c-suite', category: 'fte',
    department: 'Executive', title: 'Chief Executive Officer', gender: 'F', birthDate: '1977-04', joinDate: '2019-01-15',
    education: 'MBA', major: 'Stanford GSB', location: 'San Francisco, CA', email: 'elena.vance@novacloud.example',
    tags: ['Executive', 'Board'],
    experience: [{ id: 'e1', period: '2019.01 - Present', description: 'CEO, NovaCloud Systems', isCurrent: true }],
    customFields: { track: 'Management', jobLevel: 'L10 / CEO', workMode: 'Hybrid', costCenter: 'CC-100' },
  }),
  us2: makePerson({
    id: 'us2', employeeId: 'US-1002', name: 'Marcus Chen', level: 'vp', category: 'fte',
    department: 'Engineering', title: 'VP of Engineering', gender: 'M', birthDate: '1981-08', joinDate: '2020-03-01',
    education: 'MS', major: 'MIT Computer Science', location: 'Seattle, WA', email: 'marcus.chen@novacloud.example',
    tags: ['Platform', 'Architecture'],
    experience: [{ id: 'e1', period: '2020.03 - Present', description: 'VP Engineering — Core Platform & AI', isCurrent: true }],
    customFields: { track: 'Management', jobLevel: 'L9 / VP', workMode: 'Hybrid', costCenter: 'CC-200' },
  }),
  us3: makePerson({
    id: 'us3', employeeId: 'US-1003', name: 'Priya Nair', level: 'director', category: 'fte',
    department: 'Engineering', title: 'Director of Platform Engineering', gender: 'F', birthDate: '1985-11', joinDate: '2021-06-01',
    education: 'MS', major: 'CMU Distributed Systems', location: 'New York, NY', email: 'priya.nair@novacloud.example',
    tags: ['High-Potential', 'Cloud'],
    experience: [{ id: 'e1', period: '2021.06 - Present', description: 'Director, Platform & SRE', isCurrent: true }],
    customFields: { track: 'Management', jobLevel: 'L8 / Director', workMode: 'Remote', costCenter: 'CC-210' },
  }),
  us4: makePerson({
    id: 'us4', employeeId: 'US-1004', name: 'David Brooks', level: 'manager', category: 'fte',
    department: 'Engineering', title: 'Engineering Manager, AI Infra', gender: 'M', birthDate: '1988-02', joinDate: '2022-02-14',
    education: 'BS', major: 'UC Berkeley EECS', location: 'San Francisco, CA', email: 'david.brooks@novacloud.example',
    tags: ['AI/ML'],
    experience: [{ id: 'e1', period: '2022.02 - Present', description: 'EM, Model Serving & GPU Infra', isCurrent: true }],
    customFields: { track: 'Management', jobLevel: 'L7 / EM', workMode: 'Hybrid', costCenter: 'CC-220' },
  }),
  us5: makePerson({
    id: 'us5', employeeId: 'US-1005', name: 'Hannah Kim', level: 'staff-ic', category: 'fte',
    department: 'Engineering', title: 'Staff Software Engineer', gender: 'F', birthDate: '1990-07', joinDate: '2021-09-01',
    education: 'BS', major: 'University of Washington CS', location: 'Seattle, WA', email: 'hannah.kim@novacloud.example',
    tags: ['IC Track', 'Distributed Systems'],
    experience: [{ id: 'e1', period: '2021.09 - Present', description: 'Tech Lead, Storage Engine', isCurrent: true }],
    customFields: { track: 'IC', jobLevel: 'L6 / Staff', workMode: 'Remote', costCenter: 'CC-210' },
  }),
  us6: makePerson({
    id: 'us6', employeeId: 'US-1006', name: 'Jordan Alvarez', level: 'vp', category: 'fte',
    department: 'Product', title: 'VP of Product', gender: 'M', birthDate: '1983-09', joinDate: '2020-08-01',
    education: 'MBA', major: 'Wharton', location: 'San Francisco, CA', email: 'jordan.alvarez@novacloud.example',
    tags: ['Product Strategy'],
    experience: [{ id: 'e1', period: '2020.08 - Present', description: 'VP Product — Enterprise Suite', isCurrent: true }],
    customFields: { track: 'Management', jobLevel: 'L9 / VP', workMode: 'Hybrid', costCenter: 'CC-300' },
  }),
  us7: makePerson({
    id: 'us7', employeeId: 'US-1007', name: 'Rachel Foster', level: 'ic', category: 'contractor',
    department: 'Product', title: 'Senior Product Designer (Contract)', gender: 'F', birthDate: '1992-05', joinDate: '2024-04-01',
    education: 'BFA', major: 'RISD Interaction Design', location: 'Austin, TX', email: 'rachel.foster@novacloud.example',
    tags: ['Design Systems', 'Contractor'],
    experience: [{ id: 'e1', period: '2024.04 - Present', description: 'Design Systems Consultant', isCurrent: true }],
    customFields: { track: 'IC', jobLevel: 'C-Senior', workMode: 'Remote', costCenter: 'CC-300' },
  }),
  us8: makePerson({
    id: 'us8', employeeId: 'US-1008', name: 'Samuel Okafor', level: 'director', category: 'fte',
    department: 'Go-To-Market', title: 'Director of Enterprise Sales', gender: 'M', birthDate: '1984-12', joinDate: '2021-01-10',
    education: 'BA', major: 'Northwestern Economics', location: 'Chicago, IL', email: 'sam.okafor@novacloud.example',
    tags: ['Enterprise GTM'],
    experience: [{ id: 'e1', period: '2021.01 - Present', description: 'Enterprise Sales Lead, Americas', isCurrent: true }],
    customFields: { track: 'Management', jobLevel: 'L8 / Director', workMode: 'Remote', costCenter: 'CC-400' },
  }),
  us_tbd1: makePerson({
    id: 'us_tbd1', name: 'Open Req: Staff ML Engineer', kind: 'tbd', level: 'staff-ic', category: 'fte',
    tags: ['Q3 Headcount'], notes: 'Approved Q3 req for inference optimization',
  }),
};

const baseline: OrgData = {
  rootId: 'n_root',
  pool: ['us7'],
  nodes: {
    n_root: {
      id: 'n_root', name: 'NovaCloud Inc. (Demo)', levelId: 'company', children: ['n_eng', 'n_prod', 'n_gtm'],
      slots: [{ id: 's_ceo', role: 'CEO', personId: 'us1' }], members: [], successors: [{ personId: 'us2', readiness: 'mid' }],
    },
    n_eng: {
      id: 'n_eng', name: 'Engineering', levelId: 'org', children: ['n_plat', 'n_ai'],
      slots: [{ id: 's_vpe', role: 'VP Engineering', personId: 'us2' }], members: [], successors: [{ personId: 'us3', readiness: 'now' }], budget: 25,
    },
    n_plat: {
      id: 'n_plat', name: 'Core Platform', levelId: 'group', children: [],
      slots: [{ id: 's_plat', role: 'Director', personId: 'us3' }], members: [{ personId: 'us5', role: 'Staff SWE' }], successors: [{ personId: 'us5', readiness: 'mid' }], budget: 14, extraHeadcount: 8,
    },
    n_ai: {
      id: 'n_ai', name: 'AI Infrastructure Squad', levelId: 'team', children: [],
      slots: [{ id: 's_ai', role: 'Eng Manager', personId: 'us4' }], members: [{ personId: 'us_tbd1', role: 'Staff ML' }], successors: [], budget: 8, extraHeadcount: 4,
    },
    n_prod: {
      id: 'n_prod', name: 'Product & Design', levelId: 'org', children: [],
      slots: [{ id: 's_vpp', role: 'VP Product', personId: 'us6' }], members: [], successors: [], budget: 10, extraHeadcount: 5,
    },
    n_gtm: {
      id: 'n_gtm', name: 'Go-To-Market', levelId: 'org', children: [],
      slots: [{ id: 's_cro', role: 'VP Sales', personId: null }, { id: 's_dir', role: 'Director, Enterprise', personId: 'us8' }],
      members: [], successors: [{ personId: 'us8', readiness: 'now' }], budget: 15, extraHeadcount: 9,
    },
  },
};

const proposal = cloneOrgData(baseline);
proposal.nodes.n_prod.members.push({ personId: 'us7', role: 'Design Lead' });
proposal.pool = [];
proposal.nodes.n_gtm.slots[0].personId = 'us8';

export const usEnterpriseTemplate: OrgTemplate = {
  id: 'us-enterprise',
  version: '1.0',
  name: { zh: '美国企业（Exec·VP·Director·Squad）', en: 'US Enterprise (C-Suite / VP / Director / Squad)', ja: '米国企業（C-Suite・VP・Director・Squad）' },
  region: { zh: '美国 / 北美科技与企业', en: 'United States / North America', ja: '米国・北米' },
  description: {
    zh: '适用于美资及硅谷企业：C-Suite/Org/Group/Team 层级、IC 与管理双通道（L4-L10）、FTE 与外包 Contractor 占比监控、管理幅度（Span of Control）诊断。',
    en: 'Built for US corporate & tech orgs: Executive/VP/Director/Squad hierarchy, IC vs Management tracks, FTE vs Contractor mix, Cost Centers, and Span of Control checks.',
    ja: '米国系テック・一般企業向け。C-Suite／Org／Group／Team 階層、IC・マネジメント複線トラック、FTE／コントラクター比率、管理スパン診断に対応。',
  },
  icon: '🗽',
  accentColor: '#6366f1',
  levels: [
    { id: 'company', label: { zh: '公司总部', en: 'Company', ja: '全社' }, shortLabel: { zh: 'HQ', en: 'HQ', ja: 'HQ' }, color: '#6366f1', defaultSlotRole: { zh: 'CEO', en: 'CEO', ja: 'CEO' }, allowSuccessors: true, order: 0 },
    { id: 'org', label: { zh: '职能线 / Org', en: 'Organization (VP)', ja: '機能本部 (Org)' }, shortLabel: { zh: 'Org', en: 'Org', ja: 'Org' }, color: '#3b82f6', defaultSlotRole: { zh: 'VP', en: 'VP', ja: 'VP' }, allowSuccessors: true, showBudget: true, order: 1 },
    { id: 'group', label: { zh: '产品/工程组 (Group)', en: 'Group (Director)', ja: 'グループ (Director)' }, shortLabel: { zh: 'Group', en: 'Grp', ja: 'Grp' }, color: '#06b6d4', defaultSlotRole: { zh: 'Director', en: 'Director', ja: 'Director' }, allowSuccessors: true, showBudget: true, order: 2 },
    { id: 'team', label: { zh: '敏捷团队 (Squad)', en: 'Team / Squad', ja: 'チーム / Squad' }, shortLabel: { zh: 'Squad', en: 'Team', ja: 'Team' }, color: '#10b981', defaultSlotRole: { zh: 'Manager', en: 'Manager', ja: 'Manager' }, showBudget: true, order: 3 },
  ],
  ranks: [
    { id: 'c-suite', label: { zh: 'C-Suite / 高管', en: 'C-Suite', ja: 'C-Suite' }, isManagement: true },
    { id: 'vp', label: { zh: 'VP / SVP', en: 'VP / SVP', ja: 'VP / SVP' }, isManagement: true },
    { id: 'director', label: { zh: 'Director / Sr. Director', en: 'Director', ja: 'Director' }, isManagement: true },
    { id: 'manager', label: { zh: 'Manager / EM', en: 'Manager', ja: 'Manager' }, isManagement: true },
    { id: 'staff-ic', label: { zh: 'Staff / Principal IC', en: 'Staff / Principal IC', ja: 'Staff / Principal IC' }, isManagement: false },
    { id: 'ic', label: { zh: 'IC（工程师/专员）', en: 'Individual Contributor', ja: 'IC（一般専門職）' }, isManagement: false },
  ],
  categories: [
    { id: 'fte', label: { zh: 'FTE 正式员工', en: 'Full-Time Employee (FTE)', ja: '正社員 (FTE)' }, color: '#3b82f6', countsTowardTotal: true },
    { id: 'contractor', label: { zh: 'Contractor 外包/顾问', en: 'Contractor / Contingent', ja: '業務委託 / Contractor' }, color: '#f59e0b', countsTowardTotal: true, countsTowardRatioNumerator: true },
    { id: 'intern', label: { zh: '实习生 / Co-op', en: 'Intern / Co-op', ja: 'インターン' }, color: '#10b981', countsTowardTotal: true },
  ],
  customFields: [
    {
      key: 'track', label: { zh: '职级通道', en: 'Career Track', ja: 'キャリアトラック' }, type: 'select', showInTable: true,
      options: [
        { value: 'Management', label: { zh: '管理通道 (M)', en: 'Management', ja: 'マネジメント' } },
        { value: 'IC', label: { zh: '专业通道 (IC)', en: 'Individual Contributor', ja: 'スペシャリスト (IC)' } },
      ],
    },
    { key: 'jobLevel', label: { zh: '职级代码', en: 'Job Level', ja: 'ジョブレベル' }, type: 'text', showInTable: true, placeholder: { zh: '如 L6 / Staff', en: 'e.g. L6 / Staff', ja: '例: L6 / Staff' } },
    {
      key: 'workMode', label: { zh: '办公模式', en: 'Work Mode', ja: '勤務形態' }, type: 'select',
      options: [
        { value: 'Remote', label: { zh: '远程', en: 'Remote', ja: 'リモート' } },
        { value: 'Hybrid', label: { zh: '混合', en: 'Hybrid', ja: 'ハイブリッド' } },
        { value: 'Onsite', label: { zh: '现场', en: 'Onsite', ja: '出社' } },
      ],
    },
    { key: 'costCenter', label: { zh: '成本中心', en: 'Cost Center', ja: 'コストセンター' }, type: 'text' },
  ],
  rules: {
    ratioCheck: {
      enabled: true,
      label: { zh: '外包/Contractor 占比', en: 'Contractor Ratio', ja: '業務委託比率' },
      numeratorCategory: 'contractor',
      maxPercent: 20,
    },
    retirementAge: { enabled: false, male: 65, female: 65, defaultAge: 65, warnYears: 3 },
    spanOfControl: { minReports: 4, maxReports: 10 },
    flagOneToOne: true,
    flagEmptyUnit: true,
    budgetLabel: { zh: 'Headcount 预算', en: 'HC Plan', ja: '定員計画' },
  },
  sampleData: {
    people,
    baselineName: { zh: 'FY26 Current Org', en: 'FY26 Current Org', ja: 'FY26 現行組織' },
    proposalName: { zh: 'FY27 Growth Plan', en: 'FY27 Growth Plan', ja: 'FY27 成長計画案' },
    baseline,
    proposal,
  },
};
