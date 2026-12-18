import type { OrgTemplate, OrgData, Person } from '../types/org';
import { cloneOrgData, makePerson } from './helpers';

const people: Record<string, Person> = {
  gov1: makePerson({
    id: 'gov1', employeeId: 'GOV-001', name: '方正清', level: 'bureau', category: 'civil-servant',
    department: '委领导', title: '党组书记、主任', gender: 'M', birthDate: '1969-07', joinDate: '1992-07-01',
    education: '硕士', major: '公共行政管理', location: '市行政中心', email: 'zq.fang@municipal-demo.gov.example',
    tags: ['领导班子'],
    experience: [{ id: 'e1', period: '2022.01 - 至今', description: '市数字政务局党组书记、局长', isCurrent: true }],
    customFields: { civilRank: '一级巡视员 / 正局级', establishment: '行政编制', politicalStatus: '中共党员', tenureTerm: '2022-2027' },
  }),
  gov2: makePerson({
    id: 'gov2', employeeId: 'GOV-002', name: '李慧兰', level: 'division', category: 'civil-servant',
    department: '政策法规处', title: '处长', gender: 'F', birthDate: '1978-05', joinDate: '2001-07-01',
    education: '硕士', major: '行政法学', location: '市行政中心', email: 'hl.li@municipal-demo.gov.example',
    tags: ['法制审核'],
    experience: [{ id: 'e1', period: '2020.06 - 至今', description: '政策法规处处长', isCurrent: true }],
    customFields: { civilRank: '一级调研员 / 正处级', establishment: '行政编制', politicalStatus: '中共党员', tenureTerm: '2020-2025' },
  }),
  gov3: makePerson({
    id: 'gov3', employeeId: 'GOV-003', name: '王俊峰', level: 'division', category: 'public-inst',
    department: '大数据服务中心', title: '中心主任', gender: 'M', birthDate: '1980-11', joinDate: '2004-08-01',
    education: '本科', major: '计算机科学', location: '政务云基地', email: 'jf.wang@municipal-demo.gov.example',
    tags: ['直属事业单位'],
    experience: [{ id: 'e1', period: '2021.03 - 至今', description: '大数据服务中心主任', isCurrent: true }],
    customFields: { civilRank: '管理五级 / 正处级', establishment: '事业编制', politicalStatus: '中共党员', tenureTerm: '2021-2026' },
  }),
  gov4: makePerson({
    id: 'gov4', employeeId: 'GOV-004', name: '张晓宇', level: 'section', category: 'civil-servant',
    department: '政务审批一科', title: '科长', gender: 'M', birthDate: '1987-02', joinDate: '2010-07-01',
    education: '本科', major: '经济学', location: '市民服务大厅', email: 'xy.zhang@municipal-demo.gov.example',
    tags: ['一网通办'],
    experience: [{ id: 'e1', period: '2021.09 - 至今', description: '政务审批一科科长', isCurrent: true }],
    customFields: { civilRank: '一级主任科员 / 正科级', establishment: '行政编制', politicalStatus: '中共党员', tenureTerm: '2021-2026' },
  }),
  gov5: makePerson({
    id: 'gov5', employeeId: 'GOV-005', name: '刘思远', level: 'clerk', category: 'contract',
    department: '市民热线专班', title: '政务热线督办员（聘用）', gender: 'F', birthDate: '1994-09', joinDate: '2022-05-01',
    education: '本科', major: '社会工作', location: '市民服务大厅', email: 'sy.liu@municipal-demo.gov.example',
    tags: ['窗口服务'],
    experience: [{ id: 'e1', period: '2022.05 - 至今', description: '12345 政务热线工单督办', isCurrent: true }],
    customFields: { civilRank: '无', establishment: '政府购买服务/聘用', politicalStatus: '共青团员', tenureTerm: '年度续签' },
  }),
};

const baseline: OrgData = {
  rootId: 'n_agency',
  pool: ['gov5'],
  nodes: {
    n_agency: {
      id: 'n_agency', name: '示范市数字政务与数据管理局', levelId: 'agency', children: ['n_policy', 'n_approval', 'n_datacenter'],
      slots: [{ id: 's_dir', role: '局长', personId: 'gov1' }, { id: 's_vdir', role: '副局长', personId: null }],
      members: [], successors: [{ personId: 'gov2', readiness: 'now' }],
    },
    n_policy: {
      id: 'n_policy', name: '政策法规处', levelId: 'division', children: [],
      slots: [{ id: 's_pol', role: '处长', personId: 'gov2' }], members: [], successors: [], budget: 6, extraHeadcount: 4,
    },
    n_approval: {
      id: 'n_approval', name: '政务审批一科', levelId: 'section', children: [],
      slots: [{ id: 's_app', role: '科长', personId: 'gov4' }], members: [], successors: [], budget: 10, extraHeadcount: 7,
    },
    n_datacenter: {
      id: 'n_datacenter', name: '市大数据服务中心（直属事业单位）', levelId: 'affiliate', children: [],
      slots: [{ id: 's_dc', role: '中心主任', personId: 'gov3' }], members: [], successors: [], budget: 16, extraHeadcount: 12,
    },
  },
};

const proposal = cloneOrgData(baseline);
proposal.nodes.n_approval.members.push({ personId: 'gov5', role: '热线督办员' });
proposal.pool = [];

export const governmentTemplate: OrgTemplate = {
  id: 'government',
  version: '1.0',
  name: { zh: '政府机关 / 公共部门（机关·处室·科·直属单位）', en: 'Government Agency / Public Sector', ja: '行政機関・官公庁（局・課・係・外郭団体）' },
  region: { zh: '公共行政 / 政府机关', en: 'Public Sector / Government', ja: '行政・公共セクター' },
  description: {
    zh: '适用于政府部门与公共机构：机关本级/内设处室/科室/直属事业单位层级、行政编/事业编/政府聘用分类口径、领导职务与职级并行字段、临退与编外比例预警。',
    en: 'Tailored for public agencies & civil service: Agency/Division/Section/Affiliated Institution structure, Civil Service vs Public Institution vs Contract staff, rank/grade & retirement checks.',
    ja: '行政機関・自治体向け。局・課・係・直属機関の階層、行政職／専門職／任期付職員の区分、等級・任期・定年アラートに対応。',
  },
  icon: '⚖️',
  accentColor: '#0f766e',
  levels: [
    { id: 'agency', label: { zh: '机关本级 / 局委', en: 'Agency / Ministry', ja: '本庁・局' }, shortLabel: { zh: '机关', en: 'Agency', ja: '局' }, color: '#0f766e', defaultSlotRole: { zh: '局长 / 主任', en: 'Director / Minister', ja: '局長' }, allowSuccessors: true, order: 0 },
    { id: 'division', label: { zh: '内设处室 / 司局', en: 'Division / Bureau', ja: '部・課' }, shortLabel: { zh: '处室', en: 'Div', ja: '課' }, color: '#0284c7', defaultSlotRole: { zh: '处长', en: 'Division Chief', ja: '課長' }, allowSuccessors: true, showBudget: true, order: 1 },
    { id: 'section', label: { zh: '科室 / 股室', en: 'Section / Unit', ja: '係・室' }, shortLabel: { zh: '科室', en: 'Sec', ja: '係' }, color: '#2563eb', defaultSlotRole: { zh: '科长', en: 'Section Chief', ja: '係長' }, showBudget: true, order: 2 },
    { id: 'affiliate', label: { zh: '直属事业单位 / 中心', en: 'Affiliated Center', ja: '直属機関・センター' }, shortLabel: { zh: '直属', en: 'Affil', ja: '直属' }, color: '#7c3aed', defaultSlotRole: { zh: '中心主任', en: 'Center Director', ja: '所長' }, allowSuccessors: true, showBudget: true, order: 3 },
  ],
  ranks: [
    { id: 'bureau', label: { zh: '厅局级 / 机关领导', en: 'Executive / Bureau', ja: '局長・指定職' }, isManagement: true },
    { id: 'division', label: { zh: '处级 / 调研员', en: 'Division Grade', ja: '課長級' }, isManagement: true },
    { id: 'section', label: { zh: '科级 / 主任科员', en: 'Section Grade', ja: '係長・課長補佐級' }, isManagement: true },
    { id: 'clerk', label: { zh: '科员 / 专技 / 聘用', en: 'Officer / Clerk', ja: '一般職員・任期付' }, isManagement: false },
  ],
  categories: [
    { id: 'civil-servant', label: { zh: '行政编制（公务员）', en: 'Civil Servant', ja: '正規公務員（行政職）' }, color: '#0f766e', countsTowardTotal: true },
    { id: 'public-inst', label: { zh: '事业编制', en: 'Public Institution', ja: '外郭・専門職定員' }, color: '#2563eb', countsTowardTotal: true },
    { id: 'contract', label: { zh: '聘用制 / 购买服务', en: 'Contract / Auxiliary', ja: '会計年度任用・委託' }, color: '#f59e0b', countsTowardTotal: true, countsTowardRatioNumerator: true },
  ],
  customFields: [
    { key: 'civilRank', label: { zh: '职务职级', en: 'Civil Service Grade', ja: '級・号俸' }, type: 'text', showInTable: true },
    {
      key: 'establishment', label: { zh: '编制类别', en: 'Establishment Type', ja: '定員区分' }, type: 'select', showInTable: true,
      options: [
        { value: '行政编制', label: { zh: '行政编制', en: 'Civil Service', ja: '行政定員' } },
        { value: '事业编制', label: { zh: '事业编制', en: 'Public Institution', ja: '事業定員' } },
        { value: '政府购买服务/聘用', label: { zh: '聘用/购买服务', en: 'Contracted', ja: '任期付・委託' } },
      ],
    },
    { key: 'politicalStatus', label: { zh: '政治面貌', en: 'Affiliation', ja: '備考区分' }, type: 'text' },
    { key: 'tenureTerm', label: { zh: '任期起止', en: 'Term of Office', ja: '任期' }, type: 'text' },
  ],
  rules: {
    ratioCheck: {
      enabled: true,
      label: { zh: '聘用/辅助人员占比', en: 'Auxiliary Contract Ratio', ja: '任期付職員比率' },
      numeratorCategory: 'contract',
      maxPercent: 15,
    },
    retirementAge: { enabled: true, male: 60, female: 55, defaultAge: 60, warnYears: 3 },
    spanOfControl: { minReports: 2, maxReports: 15 },
    flagOneToOne: true,
    flagEmptyUnit: true,
    budgetLabel: { zh: '核定编制数', en: 'Authorized Cap', ja: '法定定員' },
  },
  sampleData: {
    people,
    baselineName: { zh: '现行“三定”方案', en: 'Current Mandate', ja: '現行体制（基準）' },
    proposalName: { zh: '机构职能优化方案', en: 'Agency Restructuring Plan', ja: '行政機能最適化案' },
    baseline,
    proposal,
  },
};
