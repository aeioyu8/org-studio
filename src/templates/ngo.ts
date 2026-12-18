import type { OrgTemplate, OrgData, Person } from '../types/org';
import { cloneOrgData, makePerson } from './helpers';

const people: Record<string, Person> = {
  ng1: makePerson({
    id: 'ng1', employeeId: 'NGO-01', name: 'Dr. Amara Mensah', level: 'ed', category: 'fulltime',
    department: 'Secretariat', title: 'Executive Director', gender: 'F', birthDate: '1976-09', joinDate: '2018-02-01',
    education: 'PhD', major: 'Oxford Development Studies', location: 'Geneva / Nairobi', email: 'amara@earthbridge.org.example',
    tags: ['Board Liaison', 'Fundraising'],
    experience: [{ id: 'e1', period: '2018.02 - Present', description: 'Executive Director, EarthBridge Foundation', isCurrent: true }],
    customFields: { fundingSource: 'Core Unrestricted', deploymentStatus: 'HQ', languages: 'EN / FR / Twi' },
  }),
  ng2: makePerson({
    id: 'ng2', employeeId: 'NGO-02', name: 'Mateo Silva', level: 'prog-dir', category: 'fulltime',
    department: 'Climate Programs', title: 'Director of Programs', gender: 'M', birthDate: '1982-04', joinDate: '2019-06-01',
    education: 'MPA', major: 'Columbia SIPA', location: 'Bogotá', email: 'mateo@earthbridge.org.example',
    tags: ['Grant Lead'],
    experience: [{ id: 'e1', period: '2019.06 - Present', description: 'Leads Global Clean Water & Reforestation Grants', isCurrent: true }],
    customFields: { fundingSource: 'UN Green Grant #402', deploymentStatus: 'Regional Hub', languages: 'ES / EN / PT' },
  }),
  ng3: makePerson({
    id: 'ng3', employeeId: 'NGO-03', name: 'Aisha Al-Mansoor', level: 'field-lead', category: 'project',
    department: 'Field Operations', title: 'East Africa Field Coordinator', gender: 'F', birthDate: '1988-11', joinDate: '2022-01-10',
    education: 'MS', major: 'Public Health', location: 'Nairobi', email: 'aisha@earthbridge.org.example',
    tags: ['Field Ops', 'Emergency'],
    experience: [{ id: 'e1', period: '2022.01 - Present', description: 'East Africa Clean Water Field Operations', isCurrent: true }],
    customFields: { fundingSource: 'EU Humanitarian Grant', deploymentStatus: 'Field Mission', languages: 'AR / EN / SW' },
  }),
  ng4: makePerson({
    id: 'ng4', employeeId: 'NGO-04', name: '李明轩', level: 'ops-mgr', category: 'fulltime',
    department: 'Finance & Compliance', title: 'Grants & Audit Manager', gender: 'M', birthDate: '1986-05', joinDate: '2021-04-01',
    education: 'MBA', major: 'Nonprofit Finance', location: 'Geneva', email: 'mx.li@earthbridge.org.example',
    tags: ['Audit', 'Donor Compliance'],
    experience: [{ id: 'e1', period: '2021.04 - Present', description: 'Donor Compliance & Overhead Control', isCurrent: true }],
    customFields: { fundingSource: 'Core Unrestricted', deploymentStatus: 'HQ', languages: 'ZH / EN' },
  }),
  ng5: makePerson({
    id: 'ng5', employeeId: 'NGO-05', name: 'Chloe Bennett', level: 'volunteer', category: 'volunteer',
    department: 'Community Outreach', title: 'Lead Advocacy Fellow', gender: 'F', birthDate: '1996-02', joinDate: '2025-09-01',
    education: 'BA', major: 'International Relations', location: 'London (Remote)', email: 'chloe@earthbridge.org.example',
    tags: ['Volunteer', 'Youth'],
    experience: [{ id: 'e1', period: '2025.09 - Present', description: 'Youth Climate Advocacy Volunteer', isCurrent: true }],
    customFields: { fundingSource: 'Volunteer Stipend', deploymentStatus: 'Remote', languages: 'EN / FR' },
  }),
};

const baseline: OrgData = {
  rootId: 'n_board',
  pool: ['ng5'],
  nodes: {
    n_board: {
      id: 'n_board', name: 'EarthBridge Foundation (Demo NGO)', levelId: 'board', children: ['n_prog', 'n_field', 'n_ops'],
      slots: [{ id: 's_ed', role: 'Executive Director', personId: 'ng1' }], members: [], successors: [{ personId: 'ng2', readiness: 'mid' }],
    },
    n_prog: {
      id: 'n_prog', name: 'Global Climate & Water Programs', levelId: 'program', children: [],
      slots: [{ id: 's_pd', role: 'Program Director', personId: 'ng2' }], members: [], successors: [], budget: 10, extraHeadcount: 6,
    },
    n_field: {
      id: 'n_field', name: 'East Africa Field Mission', levelId: 'field', children: [],
      slots: [{ id: 's_fl', role: 'Field Coordinator', personId: 'ng3' }], members: [], successors: [], budget: 15, extraHeadcount: 11,
    },
    n_ops: {
      id: 'n_ops', name: 'Grants, Finance & Compliance', levelId: 'ops', children: [],
      slots: [{ id: 's_ops', role: 'Grants Manager', personId: 'ng4' }], members: [], successors: [], budget: 5, extraHeadcount: 2,
    },
  },
};

const proposal = cloneOrgData(baseline);
proposal.nodes.n_prog.members.push({ personId: 'ng5', role: 'Advocacy Fellow' });
proposal.pool = [];

export const ngoTemplate: OrgTemplate = {
  id: 'ngo',
  version: '1.0',
  name: { zh: 'NGO / 公益非营利组织', en: 'NGO / Nonprofit Organization', ja: 'NGO・非営利組織' },
  region: { zh: '国际 / 跨区域公益', en: 'International / Nonprofit', ja: '国際・NPO/NGO' },
  description: {
    zh: '专为基金会与国际 NGO 设计：理事会/秘书处/项目部/一线外勤站层级、全职/项目资助/志愿者三类人员口径、资助资金来源字段与行政管理费占比监控。',
    en: 'Built for foundations & NGOs: Board/Secretariat/Programs/Field Missions, Core vs Grant-funded vs Volunteer categories, funding-source tracking, and overhead staff ratio checks.',
    ja: '財団・国際NGO向け。理事会・事務局・プログラム・現地ミッション階層、常勤・プロジェクト雇用・ボランティア区分、助成金原資管理に対応。',
  },
  icon: '🌍',
  accentColor: '#10b981',
  levels: [
    { id: 'board', label: { zh: '理事会 / 秘书处', en: 'Board & Secretariat', ja: '理事会・事務局' }, shortLabel: { zh: '总会', en: 'HQ', ja: '本部' }, color: '#059669', defaultSlotRole: { zh: '总干事 (ED)', en: 'Executive Director', ja: '事務局長' }, allowSuccessors: true, order: 0 },
    { id: 'program', label: { zh: '项目部门 (Program)', en: 'Program Division', ja: 'プログラム部門' }, shortLabel: { zh: '项目', en: 'Prog', ja: '事業' }, color: '#0d9488', defaultSlotRole: { zh: '项目总监', en: 'Program Director', ja: '事業部長' }, allowSuccessors: true, showBudget: true, order: 1 },
    { id: 'field', label: { zh: '一线外勤站 (Field)', en: 'Field Mission', ja: '現地ミッション' }, shortLabel: { zh: '外勤', en: 'Field', ja: '現地' }, color: '#f59e0b', defaultSlotRole: { zh: '外勤协调员', en: 'Field Coordinator', ja: '現地調整員' }, showBudget: true, order: 2 },
    { id: 'ops', label: { zh: '筹资/财务/合规', en: 'Operations & Grants', ja: '管理・助成金' }, shortLabel: { zh: '运营', en: 'Ops', ja: '管理' }, color: '#6366f1', defaultSlotRole: { zh: '运营经理', en: 'Operations Mgr', ja: '管理マネージャー' }, showBudget: true, order: 3 },
  ],
  ranks: [
    { id: 'ed', label: { zh: '总干事 / 秘书长', en: 'Executive Director', ja: '事務局長' }, isManagement: true },
    { id: 'prog-dir', label: { zh: '项目总监', en: 'Program Director', ja: 'プログラム長' }, isManagement: true },
    { id: 'field-lead', label: { zh: '一线站长/协调员', en: 'Field Coordinator', ja: '現地責任者' }, isManagement: true },
    { id: 'ops-mgr', label: { zh: '筹资/审计经理', en: 'Grants / Ops Manager', ja: '管理・監査担当' }, isManagement: true },
    { id: 'volunteer', label: { zh: '项目专员 / 志愿者', en: 'Officer / Volunteer', ja: '職員・ボランティア' }, isManagement: false },
  ],
  categories: [
    { id: 'fulltime', label: { zh: '全职核心员工', en: 'Core Full-Time', ja: '常勤職員' }, color: '#059669', countsTowardTotal: true },
    { id: 'project', label: { zh: '项目资助雇员', en: 'Grant-Funded Project', ja: '助成金プロジェクト雇用' }, color: '#0ea5e9', countsTowardTotal: true },
    { id: 'volunteer', label: { zh: '志愿者 / Fellow', en: 'Volunteer / Fellow', ja: 'ボランティア・フェロー' }, color: '#f59e0b', countsTowardTotal: true, countsTowardRatioNumerator: true },
  ],
  customFields: [
    { key: 'fundingSource', label: { zh: '资助资金来源 (Grant)', en: 'Funding / Grant Source', ja: '助成金・資金源' }, type: 'text', showInTable: true },
    {
      key: 'deploymentStatus', label: { zh: '派驻状态', en: 'Deployment Status', ja: '派遣区分' }, type: 'select', showInTable: true,
      options: [
        { value: 'HQ', label: { zh: '总部常驻', en: 'HQ', ja: '本部' } },
        { value: 'Regional Hub', label: { zh: '区域枢纽', en: 'Regional Hub', ja: '地域ハブ' } },
        { value: 'Field Mission', label: { zh: '一线外勤', en: 'Field Mission', ja: '現地派遣' } },
        { value: 'Remote', label: { zh: '远程协作', en: 'Remote', ja: 'リモート' } },
      ],
    },
    { key: 'languages', label: { zh: '工作语言', en: 'Working Languages', ja: '対応言語' }, type: 'text' },
  ],
  rules: {
    ratioCheck: {
      enabled: true,
      label: { zh: '志愿者占比上限', en: 'Volunteer Share Limit', ja: 'ボランティア比率' },
      numeratorCategory: 'volunteer',
      maxPercent: 40,
    },
    retirementAge: { enabled: false, male: 65, female: 65, defaultAge: 65, warnYears: 3 },
    spanOfControl: { minReports: 3, maxReports: 15 },
    flagOneToOne: false,
    flagEmptyUnit: true,
    budgetLabel: { zh: '项目核定名额', en: 'Grant Headcount', ja: '事業定員' },
  },
  sampleData: {
    people,
    baselineName: { zh: '当前年度周期', en: 'Current Grant Cycle', ja: '現行事業年度' },
    proposalName: { zh: '新资助周期扩编案', en: 'Next Grant Cycle Plan', ja: '次期助成拡充案' },
    baseline,
    proposal,
  },
};
