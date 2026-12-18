import type { OrgTemplate, OrgData, Person } from '../types/org';
import { cloneOrgData, makePerson } from './helpers';

const people: Record<string, Person> = {
  soe1: makePerson({
    id: 'soe1', employeeId: 'SOE-001', name: '赵国华', level: 'exec', category: 'cadre',
    department: '集团领导班子', title: '党委书记、董事长', gender: 'M', birthDate: '1968-10', joinDate: '1991-07-01',
    education: '硕士', major: '清华大学 能源工程', location: '北京', email: 'zhao.gh@huadian-demo.example',
    tags: ['领导班子', '正高级工程师'],
    experience: [{ id: 'e1', period: '2021.05 - 至今', description: '党委书记、董事长', isCurrent: true }],
    customFields: { politicalStatus: '中共党员', adminGrade: '正厅级/集团正职', profTitle: '正高级工程师', establishmentType: '正式在编' },
  }),
  soe2: makePerson({
    id: 'soe2', employeeId: 'SOE-002', name: '孙明远', level: 'dept-head', category: 'cadre',
    department: '党委组织部（人力资源部）', title: '部长', gender: 'M', birthDate: '1975-03', joinDate: '1998-07-01',
    education: '硕士', major: '中国人民大学 公共管理', location: '北京', email: 'sun.my@huadian-demo.example',
    tags: ['中层正职', '党务骨干'],
    experience: [{ id: 'e1', period: '2020.03 - 至今', description: '党委组织部（人力资源部）部长', isCurrent: true }],
    customFields: { politicalStatus: '中共党员', adminGrade: '中层正职', profTitle: '高级经济师', establishmentType: '正式在编' },
  }),
  soe3: makePerson({
    id: 'soe3', employeeId: 'SOE-003', name: '周建平', level: 'dept-head', category: 'cadre',
    department: '生产运营部', title: '总经理', gender: 'M', birthDate: '1972-08', joinDate: '1995-07-01',
    education: '本科', major: '华北电力大学 电力系统', location: '北京', email: 'zhou.jp@huadian-demo.example',
    tags: ['安全生产责任人'],
    experience: [{ id: 'e1', period: '2019.09 - 至今', description: '生产运营部总经理', isCurrent: true }],
    customFields: { politicalStatus: '中共党员', adminGrade: '中层正职', profTitle: '正高级工程师', establishmentType: '正式在编' },
  }),
  soe4: makePerson({
    id: 'soe4', employeeId: 'SOE-004', name: '林芳', level: 'division-head', category: 'cadre',
    department: '党委组织部（人力资源部）', title: '干部处处长', gender: 'F', birthDate: '1981-04', joinDate: '2004-07-01',
    education: '硕士', major: '北京师范大学 心理学', location: '北京', email: 'lin.f@huadian-demo.example',
    tags: ['后备干部'],
    experience: [{ id: 'e1', period: '2021.08 - 至今', description: '干部处处长', isCurrent: true }],
    customFields: { politicalStatus: '中共党员', adminGrade: '中层副职', profTitle: '高级政工师', establishmentType: '正式在编' },
  }),
  soe5: makePerson({
    id: 'soe5', employeeId: 'SOE-005', name: '吴志强', level: 'section-head', category: 'staff',
    department: '生产运营部', title: '调度控制科科长', gender: 'M', birthDate: '1984-06', joinDate: '2007-07-01',
    education: '本科', major: '西安交通大学 电气工程', location: '北京', email: 'wu.zq@huadian-demo.example',
    tags: ['青年骨干'],
    experience: [{ id: 'e1', period: '2020.01 - 至今', description: '调度控制科科长', isCurrent: true }],
    customFields: { politicalStatus: '中共党员', adminGrade: '科级正职', profTitle: '高级工程师', establishmentType: '正式在编' },
  }),
  soe6: makePerson({
    id: 'soe6', employeeId: 'SOE-006', name: '郑晓彤', level: 'employee', category: 'external',
    department: '数字化转型中心', title: '数据治理专员（劳务外包）', gender: 'F', birthDate: '1994-11', joinDate: '2023-03-01',
    education: '本科', major: '北京邮电大学 信息管理', location: '北京', email: 'zheng.xt@huadian-demo.example',
    tags: ['数字化', '编外'],
    experience: [{ id: 'e1', period: '2023.03 - 至今', description: '数据资产治理专员', isCurrent: true }],
    customFields: { politicalStatus: '共青团员', adminGrade: '无', profTitle: '中级工程师', establishmentType: '劳务派遣/编外' },
  }),
};

const baseline: OrgData = {
  rootId: 'n_grp',
  pool: ['soe6'],
  nodes: {
    n_grp: {
      id: 'n_grp', name: '华能智电示范集团公司', levelId: 'group', children: ['n_orgdept', 'n_ops', 'n_dig'],
      slots: [{ id: 's_chair', role: '党委书记/董事长', personId: 'soe1' }, { id: 's_gm', role: '党委副书记/总经理', personId: null }],
      members: [], successors: [{ personId: 'soe3', readiness: 'mid' }],
    },
    n_orgdept: {
      id: 'n_orgdept', name: '党委组织部（人力资源部）', levelId: 'dept', children: ['n_cadre'],
      slots: [{ id: 's_od', role: '部长', personId: 'soe2' }], members: [], successors: [{ personId: 'soe4', readiness: 'now' }], budget: 10,
    },
    n_cadre: {
      id: 'n_cadre', name: '干部管理处', levelId: 'division', children: [],
      slots: [{ id: 's_cd', role: '处长', personId: 'soe4' }], members: [], successors: [], extraHeadcount: 4,
    },
    n_ops: {
      id: 'n_ops', name: '生产运营部', levelId: 'dept', children: ['n_disp'],
      slots: [{ id: 's_ops', role: '总经理', personId: 'soe3' }], members: [], successors: [{ personId: 'soe5', readiness: 'mid' }], budget: 18,
    },
    n_disp: {
      id: 'n_disp', name: '调度控制科', levelId: 'section', children: [],
      slots: [{ id: 's_disp', role: '科长', personId: 'soe5' }], members: [], successors: [], extraHeadcount: 11,
    },
    n_dig: {
      id: 'n_dig', name: '数字化转型中心', levelId: 'dept', children: [],
      slots: [{ id: 's_dig', role: '主任', personId: null }], members: [], successors: [], budget: 8, isNew: true,
    },
  },
};

const proposal = cloneOrgData(baseline);
proposal.nodes.n_dig.members.push({ personId: 'soe6', role: '数据治理专员' });
proposal.pool = [];

export const cnSoeTemplate: OrgTemplate = {
  id: 'cn-soe',
  version: '1.0',
  name: { zh: '中国国有企业（集团·部室·处室·科室）', en: 'Chinese State-Owned Enterprise (SOE)', ja: '中国国有企業（集団・部室・処・科）' },
  region: { zh: '中国大陆 · 国央企', en: 'China (SOE)', ja: '中国（国有企業）' },
  description: {
    zh: '适配中国国企/央企组织特征：集团/一级部室/处室/科室/班组层级、党政双线岗位、政治面貌与专业技术职称字段、正式在编与编外用工比例监控、退休预警。',
    en: 'Designed for Chinese SOEs: Group/Department/Division/Section hierarchy, Party & Executive slots, political status & professional title fields, formal vs contingent headcount ratio.',
    ja: '中国国有企業向け。集団・部室・処・科階層、党政兼務ポスト、政治面貌・専門職称項目、正規定員と外部要員の比率チェックに対応。',
  },
  icon: '🏛️',
  accentColor: '#dc2626',
  levels: [
    { id: 'group', label: { zh: '集团 / 总公司', en: 'Group HQ', ja: '集団本社' }, shortLabel: { zh: '集团', en: 'HQ', ja: '集団' }, color: '#dc2626', defaultSlotRole: { zh: '董事长/书记', en: 'Chairman', ja: '董事長' }, allowSuccessors: true, order: 0 },
    { id: 'dept', label: { zh: '一级职能部室', en: 'Department', ja: '一級部室' }, shortLabel: { zh: '部室', en: 'Dept', ja: '部室' }, color: '#ea580c', defaultSlotRole: { zh: '部长/总经理', en: 'Director General', ja: '部長' }, allowSuccessors: true, showBudget: true, order: 1 },
    { id: 'division', label: { zh: '处室 / 二级中心', en: 'Division', ja: '処・センター' }, shortLabel: { zh: '处', en: 'Div', ja: '処' }, color: '#d97706', defaultSlotRole: { zh: '处长', en: 'Division Chief', ja: '処長' }, allowSuccessors: true, showBudget: true, order: 2 },
    { id: 'section', label: { zh: '科室', en: 'Section', ja: '科' }, shortLabel: { zh: '科', en: 'Sec', ja: '科' }, color: '#2563eb', defaultSlotRole: { zh: '科长', en: 'Section Chief', ja: '科長' }, order: 3 },
    { id: 'crew', label: { zh: '班组 / 站点', en: 'Crew / Station', ja: '班・現場' }, shortLabel: { zh: '班组', en: 'Crew', ja: '班' }, color: '#16a34a', defaultSlotRole: { zh: '班长', en: 'Crew Leader', ja: '班長' }, order: 4 },
  ],
  ranks: [
    { id: 'exec', label: { zh: '领导班子', en: 'Executive Leadership', ja: '経営幹部' }, isManagement: true },
    { id: 'dept-head', label: { zh: '中层正职', en: 'Dept Head', ja: '中堅正職' }, isManagement: true },
    { id: 'division-head', label: { zh: '中层副职/处级', en: 'Deputy / Division', ja: '処級・副職' }, isManagement: true },
    { id: 'section-head', label: { zh: '科级干部', en: 'Section Head', ja: '科級幹部' }, isManagement: true },
    { id: 'employee', label: { zh: '一般职工', en: 'Staff', ja: '一般職員' }, isManagement: false },
  ],
  categories: [
    { id: 'cadre', label: { zh: '在编管理干部', en: 'Formal Cadre', ja: '正規管理幹部' }, color: '#dc2626', countsTowardTotal: true },
    { id: 'staff', label: { zh: '在编职工', en: 'Formal Staff', ja: '正規職員' }, color: '#2563eb', countsTowardTotal: true },
    { id: 'external', label: { zh: '劳务派遣/编外', en: 'Contingent / Outsourced', ja: '派遣・定員外' }, color: '#9333ea', countsTowardTotal: true, countsTowardRatioNumerator: true },
  ],
  customFields: [
    {
      key: 'politicalStatus', label: { zh: '政治面貌', en: 'Political Status', ja: '政治面貌' }, type: 'select', showInTable: true,
      options: [
        { value: '中共党员', label: { zh: '中共党员', en: 'CPC Member', ja: '中共党員' } },
        { value: '共青团员', label: { zh: '共青团员', en: 'Youth League', ja: '共青団員' } },
        { value: '民主党派', label: { zh: '民主党派', en: 'Democratic Party', ja: '民主党派' } },
        { value: '群众', label: { zh: '群众', en: 'Unaffiliated', ja: '一般' } },
      ],
    },
    { key: 'adminGrade', label: { zh: '职级/行政级别', en: 'Admin Grade', ja: '行政等級' }, type: 'text', showInTable: true },
    { key: 'profTitle', label: { zh: '专业技术职称', en: 'Professional Title', ja: '専門技術職称' }, type: 'text', showInTable: true },
    {
      key: 'establishmentType', label: { zh: '编制性质', en: 'Establishment Type', ja: '定員区分' }, type: 'select',
      options: [
        { value: '正式在编', label: { zh: '正式在编', en: 'Permanent', ja: '正規定員' } },
        { value: '合同制', label: { zh: '市场化合同制', en: 'Contract', ja: '契約制' } },
        { value: '劳务派遣/编外', label: { zh: '劳务派遣/编外', en: 'Outsourced', ja: '派遣・外注' } },
      ],
    },
  ],
  rules: {
    ratioCheck: {
      enabled: true,
      label: { zh: '编外用工占比', en: 'Contingent Ratio', ja: '定員外比率' },
      numeratorCategory: 'external',
      maxPercent: 10,
    },
    retirementAge: { enabled: true, male: 60, female: 55, defaultAge: 60, warnYears: 3 },
    spanOfControl: { minReports: 3, maxReports: 15 },
    flagOneToOne: true,
    flagEmptyUnit: true,
    budgetLabel: { zh: '三定编制', en: 'Authorized HC', ja: '定員枠' },
  },
  sampleData: {
    people,
    baselineName: { zh: '现行“三定”架构（基线）', en: 'Current Structure (Baseline)', ja: '現行組織（基準）' },
    proposalName: { zh: '深化改革优化方案', en: 'Reform Optimization Proposal', ja: '改革最適化案' },
    baseline,
    proposal,
  },
};
