import type { OrgTemplate, OrgData, Person } from '../types/org';
import { cloneOrgData, makePerson } from './helpers';

const people: Record<string, Person> = {
  pr1: makePerson({
    id: 'pr1', employeeId: 'PV-001', name: '林致远', level: 'm5', category: 'rd',
    department: '总办', title: '创始人 / CEO', gender: 'M', birthDate: '1982-05', joinDate: '2016-03-01',
    education: '硕士', major: '浙江大学 计算机科学', location: '杭州', email: 'zy.lin@xinghe-tech.example',
    tags: ['创始人', '战略'],
    experience: [{ id: 'e1', period: '2016.03 - 至今', description: '星河智联创始人兼 CEO', isCurrent: true }],
    customFields: { pmLevel: 'M5 / 合伙人', okrOwner: '公司级 OKR', equityPool: '核心持股' },
  }),
  pr2: makePerson({
    id: 'pr2', employeeId: 'PV-002', name: '陈思琪', level: 'm4', category: 'biz',
    department: '商业化 BG', title: '商业化 BG 总裁', gender: 'F', birthDate: '1986-09', joinDate: '2018-06-01',
    education: '本科', major: '复旦大学 市场营销', location: '上海', email: 'sq.chen@xinghe-tech.example',
    tags: ['增长', '大客户'],
    experience: [{ id: 'e1', period: '2021.01 - 至今', description: '商业化 BG 总裁，负责 ARR 增长', isCurrent: true }],
    customFields: { pmLevel: 'M4 / VP', okrOwner: '营收增长 45%', equityPool: '期权激励' },
  }),
  pr3: makePerson({
    id: 'pr3', employeeId: 'PV-003', name: '张子轩', level: 'm3', category: 'rd',
    department: '产品研发中心', title: '研发中心负责人', gender: 'M', birthDate: '1987-01', joinDate: '2017-08-15',
    education: '硕士', major: '上海交通大学 软件工程', location: '杭州', email: 'zx.zhang@xinghe-tech.example',
    tags: ['架构', 'AI Agent'],
    experience: [{ id: 'e1', period: '2020.06 - 至今', description: '产品研发中心总监', isCurrent: true }],
    customFields: { pmLevel: 'M3 / P9', okrOwner: '核心平台稳定性 99.95%', equityPool: '期权激励' },
  }),
  pr4: makePerson({
    id: 'pr4', employeeId: 'PV-004', name: '许嘉豪', level: 'p8', category: 'rd',
    department: '产品研发中心', title: '算法架构师', gender: 'M', birthDate: '1991-03', joinDate: '2020-04-01',
    education: '博士', major: '中科院计算所 人工智能', location: '杭州', email: 'jh.xu@xinghe-tech.example',
    tags: ['大模型', '高潜'],
    experience: [{ id: 'e1', period: '2022.01 - 至今', description: '算法团队 Tech Lead', isCurrent: true }],
    customFields: { pmLevel: 'P8 / 高级专家', okrOwner: '推理成本下降 40%', equityPool: '期权激励' },
  }),
  pr5: makePerson({
    id: 'pr5', employeeId: 'PV-005', name: '苏婉清', level: 'm2', category: 'func',
    department: '组织发展部', title: 'HRBP 总监', gender: 'F', birthDate: '1989-12', joinDate: '2019-10-01',
    education: '本科', major: '南京大学 劳动与社会保障', location: '杭州', email: 'wq.su@xinghe-tech.example',
    tags: ['OD', '政委体系'],
    experience: [{ id: 'e1', period: '2021.05 - 至今', description: '研发与商业化 HRBP 负责人', isCurrent: true }],
    customFields: { pmLevel: 'M2 / P7', okrOwner: '关键岗位满编率 95%', equityPool: '期权激励' },
  }),
  pr6: makePerson({
    id: 'pr6', employeeId: 'PV-006', name: '陆晨', level: 'p7', category: 'biz',
    department: '商业化 BG', title: '华东大区销售总监', gender: 'M', birthDate: '1990-06', joinDate: '2021-03-01',
    education: '本科', major: '华东理工大学', location: '上海', email: 'c.lu@xinghe-tech.example',
    tags: ['KA 销售'],
    experience: [{ id: 'e1', period: '2021.03 - 至今', description: '华东大区负责人', isCurrent: true }],
    customFields: { pmLevel: 'M2 / P7', okrOwner: '华东签约 8000万', equityPool: '绩效奖金' },
  }),
};

const baseline: OrgData = {
  rootId: 'n_co',
  pool: [],
  nodes: {
    n_co: {
      id: 'n_co', name: '星河智联科技（演示）', levelId: 'co', children: ['n_rd', 'n_biz', 'n_od'],
      slots: [{ id: 's_ceo', role: 'CEO', personId: 'pr1' }], members: [], successors: [{ personId: 'pr2', readiness: 'mid' }],
    },
    n_rd: {
      id: 'n_rd', name: '产品研发中心', levelId: 'center', children: ['n_algo', 'n_app'],
      slots: [{ id: 's_cto', role: '研发负责人', personId: 'pr3' }], members: [], successors: [{ personId: 'pr4', readiness: 'mid' }], budget: 40,
    },
    n_algo: {
      id: 'n_algo', name: 'AI 算法团队', levelId: 'team', children: [],
      slots: [{ id: 's_algo', role: 'Team Lead', personId: 'pr4' }], members: [], successors: [], budget: 15, extraHeadcount: 10,
    },
    n_app: {
      id: 'n_app', name: '应用研发部', levelId: 'dept', children: [],
      slots: [{ id: 's_app', role: '部门负责人', personId: null }], members: [], successors: [], budget: 25, extraHeadcount: 16,
    },
    n_biz: {
      id: 'n_biz', name: '商业化 BG', levelId: 'bg', children: ['n_east'],
      slots: [{ id: 's_bg', role: 'BG 总裁', personId: 'pr2' }], members: [], successors: [{ personId: 'pr6', readiness: 'mid' }], budget: 30,
    },
    n_east: {
      id: 'n_east', name: '华东大区', levelId: 'dept', children: [],
      slots: [{ id: 's_east', role: '大区总监', personId: 'pr6' }], members: [], successors: [], extraHeadcount: 12,
    },
    n_od: {
      id: 'n_od', name: '组织发展部 (HR/政委)', levelId: 'dept', children: [],
      slots: [{ id: 's_od', role: 'HRBP 总监', personId: 'pr5' }], members: [], successors: [], budget: 6, extraHeadcount: 4,
    },
  },
};

const proposal = cloneOrgData(baseline);
proposal.nodes.n_app.slots[0].personId = 'pr3';
proposal.nodes.n_app.slots[0].concurrent = true;

export const cnPrivateTemplate: OrgTemplate = {
  id: 'cn-private',
  version: '1.0',
  name: { zh: '中国民营/互联网企业（BG·BU·中心·团队）', en: 'Chinese Private / Tech Company (BG/BU)', ja: '中国民間・IT企業（BG・BU・チーム）' },
  region: { zh: '中国大陆 · 民企/科技', en: 'China (Private / Tech)', ja: '中国（民間・IT）' },
  description: {
    zh: '适用于高速成长的中国民营及互联网企业：BG/BU/中心/部门/敏捷小组、P/M 双通道职级、研发/业务/中后台职能占比与扁平化管理幅度检查。',
    en: 'Tailored for agile Chinese private & tech firms: BG/BU/Center/Team structure, P/M dual career ladder, R&D vs Business vs G&A ratio, and flat span of control.',
    ja: '中国の急成長民間・IT企業向け。BG／BU／センター／チーム構成、P・M 複線等級、中後方比率、フラット組織スパン診断に対応。',
  },
  icon: '🚀',
  accentColor: '#0ea5e9',
  levels: [
    { id: 'co', label: { zh: '公司总办', en: 'Company HQ', ja: '本社' }, shortLabel: { zh: '总办', en: 'HQ', ja: '本社' }, color: '#0ea5e9', defaultSlotRole: { zh: 'CEO', en: 'CEO', ja: 'CEO' }, allowSuccessors: true, order: 0 },
    { id: 'bg', label: { zh: '事业群 (BG/BU)', en: 'Business Group (BG)', ja: '事業群 (BG)' }, shortLabel: { zh: 'BG', en: 'BG', ja: 'BG' }, color: '#6366f1', defaultSlotRole: { zh: 'BG 总裁', en: 'BG President', ja: 'BG総裁' }, allowSuccessors: true, showBudget: true, order: 1 },
    { id: 'center', label: { zh: '中心 / 产研线', en: 'Center', ja: 'センター' }, shortLabel: { zh: '中心', en: 'Ctr', ja: 'Ctr' }, color: '#14b8a6', defaultSlotRole: { zh: '中心负责人', en: 'Center Head', ja: 'センター長' }, allowSuccessors: true, showBudget: true, order: 2 },
    { id: 'dept', label: { zh: '业务/职能部门', en: 'Department', ja: '部門' }, shortLabel: { zh: '部门', en: 'Dept', ja: '部門' }, color: '#f59e0b', defaultSlotRole: { zh: '总监', en: 'Director', ja: '総監' }, allowSuccessors: true, showBudget: true, order: 3 },
    { id: 'team', label: { zh: '项目组 / 小组', en: 'Squad / Team', ja: 'チーム' }, shortLabel: { zh: '小组', en: 'Team', ja: 'チーム' }, color: '#ec4899', defaultSlotRole: { zh: 'Team Lead', en: 'Team Lead', ja: 'リーダー' }, showBudget: true, order: 4 },
  ],
  ranks: [
    { id: 'm5', label: { zh: 'M5 / 合伙人', en: 'M5 / Partner', ja: 'M5 / パートナー' }, isManagement: true },
    { id: 'm4', label: { zh: 'M4 / VP', en: 'M4 / VP', ja: 'M4 / VP' }, isManagement: true },
    { id: 'm3', label: { zh: 'M3 / 高级总监', en: 'M3 / Sr. Director', ja: 'M3 / 上級総監' }, isManagement: true },
    { id: 'm2', label: { zh: 'M2 / 经理', en: 'M2 / Manager', ja: 'M2 / マネージャー' }, isManagement: true },
    { id: 'p8', label: { zh: 'P8+ 高级专家', en: 'P8+ Principal', ja: 'P8+ エキスパート' }, isManagement: false },
    { id: 'p7', label: { zh: 'P6-P7 骨干', en: 'P6-P7 Senior', ja: 'P6-P7 シニア' }, isManagement: false },
    { id: 'p5', label: { zh: 'P5 专员/工程师', en: 'P5 Associate', ja: 'P5 一般職' }, isManagement: false },
  ],
  categories: [
    { id: 'rd', label: { zh: '产研技术', en: 'Product & R&D', ja: '研究開発' }, color: '#0ea5e9', countsTowardTotal: true },
    { id: 'biz', label: { zh: '业务与增长', en: 'Business & Sales', ja: '事業・営業' }, color: '#10b981', countsTowardTotal: true },
    { id: 'func', label: { zh: '中后台职能', en: 'G&A / Functions', ja: 'コーポレート' }, color: '#f59e0b', countsTowardTotal: true, countsTowardRatioNumerator: true },
  ],
  customFields: [
    { key: 'pmLevel', label: { zh: 'P/M 职级', en: 'P/M Level', ja: 'P/M 等級' }, type: 'text', showInTable: true },
    { key: 'okrOwner', label: { zh: '核心 OKR 归属', en: 'Primary OKR', ja: '担当 OKR' }, type: 'text', showInTable: true },
    {
      key: 'equityPool', label: { zh: '激励类型', en: 'Incentive Plan', ja: 'インセンティブ' }, type: 'select',
      options: [
        { value: '核心持股', label: { zh: '核心持股', en: 'Founder/Core Equity', ja: '中核持株' } },
        { value: '期权激励', label: { zh: 'ESOP 期权', en: 'ESOP Options', ja: 'ストックオプション' } },
        { value: '绩效奖金', label: { zh: '现金绩效', en: 'Cash Bonus', ja: '業績賞与' } },
      ],
    },
  ],
  rules: {
    ratioCheck: {
      enabled: true,
      label: { zh: '中后台职能占比', en: 'G&A Ratio', ja: 'コーポレート比率' },
      numeratorCategory: 'func',
      maxPercent: 18,
    },
    retirementAge: { enabled: false, male: 60, female: 55, defaultAge: 60, warnYears: 3 },
    spanOfControl: { minReports: 4, maxReports: 12 },
    flagOneToOne: true,
    flagEmptyUnit: true,
    budgetLabel: { zh: 'HC 编制', en: 'HC Budget', ja: 'HC 計画' },
  },
  sampleData: {
    people,
    baselineName: { zh: 'H1 现行架构', en: 'H1 Current Org', ja: '上期 現行組織' },
    proposalName: { zh: 'H2 敏捷调整草案', en: 'H2 Agile Reorg Proposal', ja: '下期 組織再編案' },
    baseline,
    proposal,
  },
};
