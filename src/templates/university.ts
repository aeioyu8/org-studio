import type { OrgTemplate, OrgData, Person } from '../types/org';
import { cloneOrgData, makePerson } from './helpers';

const people: Record<string, Person> = {
  uni1: makePerson({
    id: 'uni1', employeeId: 'UNI-001', name: '陈明德 教授', englishName: 'Prof. Mingde Chen', level: 'president', category: 'faculty',
    department: '校领导', title: '校长', gender: 'M', birthDate: '1967-04', joinDate: '1996-09-01',
    education: '博士', major: '凝聚态物理', location: '主校区', email: 'm.chen@pacific-uni.edu.example',
    tags: ['院士', '博士生导师'],
    experience: [{ id: 'e1', period: '2020.09 - 至今', description: '校长、学术委员会主任', isCurrent: true }],
    customFields: { academicTitle: '正教授', tenureTrack: '终身教职 (Tenured)', researchField: '量子材料', teachingLoad: '2 门/年' },
  }),
  uni2: makePerson({
    id: 'uni2', employeeId: 'UNI-002', name: 'Dr. Evelyn Park', level: 'dean', category: 'faculty',
    department: '信息与计算机学院', title: '院长 / 教授', gender: 'F', birthDate: '1975-11', joinDate: '2008-08-01',
    education: 'PhD', major: 'Stanford Computer Science', location: '东校区', email: 'e.park@pacific-uni.edu.example',
    tags: ['博导', '国家杰青'],
    experience: [{ id: 'e1', period: '2021.09 - 至今', description: '信息与计算机学院院长', isCurrent: true }],
    customFields: { academicTitle: '正教授', tenureTrack: '终身教职 (Tenured)', researchField: '人工智能与系统', teachingLoad: '3 门/年' },
  }),
  uni3: makePerson({
    id: 'uni3', employeeId: 'UNI-003', name: '周文博', level: 'assoc-prof', category: 'faculty',
    department: '人工智能系', title: '副系主任 / 副教授', gender: 'M', birthDate: '1986-03', joinDate: '2017-07-01',
    education: '博士', major: '机器学习', location: '东校区', email: 'wb.zhou@pacific-uni.edu.example',
    tags: ['硕士生导师', '准聘-长聘'],
    experience: [{ id: 'e1', period: '2022.09 - 至今', description: '人工智能系副教授、大模型课题组 PI', isCurrent: true }],
    customFields: { academicTitle: '副教授', tenureTrack: '准聘 (Tenure-Track)', researchField: '多模态大模型', teachingLoad: '4 门/年' },
  }),
  uni4: makePerson({
    id: 'uni4', employeeId: 'UNI-004', name: '林雪梅', level: 'admin-dir', category: 'admin',
    department: '教务处', title: '教务处处长', gender: 'F', birthDate: '1979-08', joinDate: '2005-07-01',
    education: '硕士', major: '高等教育学', location: '主校区', email: 'xm.lin@pacific-uni.edu.example',
    tags: ['教学评估'],
    experience: [{ id: 'e1', period: '2020.03 - 至今', description: '教务处处长，统筹本科培养方案', isCurrent: true }],
    customFields: { academicTitle: '研究员（教育管理）', tenureTrack: '行政编', researchField: '课程建设', teachingLoad: '0' },
  }),
  uni5: makePerson({
    id: 'uni5', employeeId: 'UNI-005', name: '赵天宇', level: 'lecturer', category: 'support',
    department: '实验中心', title: '高级实验师', gender: 'M', birthDate: '1989-12', joinDate: '2018-03-01',
    education: '硕士', major: '电子工程', location: '东校区', email: 'ty.zhao@pacific-uni.edu.example',
    tags: ['算力集群'],
    experience: [{ id: 'e1', period: '2018.03 - 至今', description: 'GPU 教学科研算力平台负责人', isCurrent: true }],
    customFields: { academicTitle: '高级实验师', tenureTrack: '教辅编', researchField: 'HPC 运维', teachingLoad: '实验课' },
  }),
};

const baseline: OrgData = {
  rootId: 'n_uni',
  pool: ['uni5'],
  nodes: {
    n_uni: {
      id: 'n_uni', name: '环太平洋示范大学 (Demo)', levelId: 'university', children: ['n_cs', 'n_acad'],
      slots: [{ id: 's_pres', role: '校长', personId: 'uni1' }], members: [], successors: [{ personId: 'uni2', readiness: 'mid' }],
    },
    n_cs: {
      id: 'n_cs', name: '信息与计算机学院', levelId: 'school', children: ['n_ai_dept', 'n_lab'],
      slots: [{ id: 's_dean', role: '院长', personId: 'uni2' }], members: [], successors: [{ personId: 'uni3', readiness: 'mid' }], budget: 32,
    },
    n_ai_dept: {
      id: 'n_ai_dept', name: '人工智能系', levelId: 'department', children: [],
      slots: [{ id: 's_chair', role: '系主任', personId: null }, { id: 's_vchair', role: '副系主任', personId: 'uni3' }],
      members: [], successors: [], budget: 18, extraHeadcount: 14,
    },
    n_lab: {
      id: 'n_lab', name: '智能算力实验中心', levelId: 'lab', children: [],
      slots: [{ id: 's_lab', role: '中心主任', personId: null }], members: [], successors: [], budget: 6, extraHeadcount: 3,
    },
    n_acad: {
      id: 'n_acad', name: '教务处', levelId: 'office', children: [],
      slots: [{ id: 's_ao', role: '处长', personId: 'uni4' }], members: [], successors: [], budget: 8, extraHeadcount: 6,
    },
  },
};

const proposal = cloneOrgData(baseline);
proposal.nodes.n_lab.slots[0].personId = 'uni5';
proposal.pool = [];

export const universityTemplate: OrgTemplate = {
  id: 'university',
  version: '1.0',
  name: { zh: '高校 / 科研院所（校·院·系·课题组）', en: 'University / Research Institute', ja: '大学・研究機関（大学・学部・学科・研究室）' },
  region: { zh: '全球高校与科研机构', en: 'Global Academia & Research', ja: '大学・研究機関' },
  description: {
    zh: '适用于大学、中小学集团与研究院：校级/学院/系所/教研室与实验室/职能处室架构、教授/副教授/讲师职称字段、教研 vs 行政人员比例检查。',
    en: 'Designed for universities & schools: University/School/Department/Lab/Admin Office hierarchy, Academic Titles & Tenure-Track fields, Faculty vs Admin ratio check.',
    ja: '大学・研究機関向け。大学・学部・学科・研究室・事務局の階層、教授／准教授／助教の職位、テニュア区分、教員／事務職員比率チェックに対応。',
  },
  icon: '🎓',
  accentColor: '#8b5cf6',
  levels: [
    { id: 'university', label: { zh: '学校 / 研究院', en: 'University / Institute', ja: '大学・研究所' }, shortLabel: { zh: '校级', en: 'Uni', ja: '全学' }, color: '#7c3aed', defaultSlotRole: { zh: '校长 / 院长', en: 'President', ja: '学長' }, allowSuccessors: true, order: 0 },
    { id: 'school', label: { zh: '学院 / 学部', en: 'School / Faculty', ja: '学部・研究科' }, shortLabel: { zh: '学院', en: 'Sch', ja: '学部' }, color: '#4f46e5', defaultSlotRole: { zh: '院长', en: 'Dean', ja: '学部長' }, allowSuccessors: true, showBudget: true, order: 1 },
    { id: 'department', label: { zh: '学系 / 研究所', en: 'Academic Dept', ja: '学科・専攻' }, shortLabel: { zh: '系所', en: 'Dept', ja: '学科' }, color: '#0ea5e9', defaultSlotRole: { zh: '系主任', en: 'Dept Chair', ja: '学科長' }, allowSuccessors: true, showBudget: true, order: 2 },
    { id: 'lab', label: { zh: '实验室 / 课题组 / 教研室', en: 'Lab / Research Group', ja: '研究室・センター' }, shortLabel: { zh: '课题组', en: 'Lab', ja: '研' }, color: '#10b981', defaultSlotRole: { zh: 'PI / 主任', en: 'PI / Lab Director', ja: '研究室長' }, showBudget: true, order: 3 },
    { id: 'office', label: { zh: '行政职能处室', en: 'Administrative Office', ja: '事務部門' }, shortLabel: { zh: '处室', en: 'Admin', ja: '事務' }, color: '#f59e0b', defaultSlotRole: { zh: '处长', en: 'Director', ja: '部長・課長' }, showBudget: true, order: 4 },
  ],
  ranks: [
    { id: 'president', label: { zh: '校领导', en: 'President / Provost', ja: '学長・理事' }, isManagement: true },
    { id: 'dean', label: { zh: '院长 / 教授', en: 'Dean / Full Professor', ja: '学部長・教授' }, isManagement: true },
    { id: 'assoc-prof', label: { zh: '副教授 / 副研究员', en: 'Associate Professor', ja: '准教授' }, isManagement: true },
    { id: 'admin-dir', label: { zh: '职能处室负责人', en: 'Admin Director', ja: '事務管理職' }, isManagement: true },
    { id: 'lecturer', label: { zh: '讲师 / 助教 / 实验师', en: 'Lecturer / Research Staff', ja: '講師・助教・技術職員' }, isManagement: false },
  ],
  categories: [
    { id: 'faculty', label: { zh: '专任教师/科研', en: 'Faculty / Researchers', ja: '教員・研究者' }, color: '#7c3aed', countsTowardTotal: true },
    { id: 'support', label: { zh: '教辅/实验技术', en: 'Lab & Teaching Support', ja: '技術・教育支援' }, color: '#0ea5e9', countsTowardTotal: true },
    { id: 'admin', label: { zh: '行政管理人员', en: 'Administrative Staff', ja: '事務職員' }, color: '#f59e0b', countsTowardTotal: true, countsTowardRatioNumerator: true },
  ],
  customFields: [
    {
      key: 'academicTitle', label: { zh: '专业职称', en: 'Academic Title', ja: '職位・職名' }, type: 'select', showInTable: true,
      options: [
        { value: '正教授', label: { zh: '正教授 / 研究员', en: 'Full Professor', ja: '教授' } },
        { value: '副教授', label: { zh: '副教授 / 副研究员', en: 'Associate Professor', ja: '准教授' } },
        { value: '助理教授/讲师', label: { zh: '助理教授 / 讲师', en: 'Assistant Prof / Lecturer', ja: '講師・助教' } },
        { value: '高级实验师', label: { zh: '高级实验师', en: 'Senior Lab Engineer', ja: '技術専門職員' } },
        { value: '研究员（教育管理）', label: { zh: '教育管理系列', en: 'Admin Specialist', ja: '事務専門職' } },
      ],
    },
    { key: 'tenureTrack', label: { zh: '聘任制度', en: 'Tenure / Track', ja: '任期・テニュア' }, type: 'text', showInTable: true },
    { key: 'researchField', label: { zh: '研究方向/学科', en: 'Research Field', ja: '研究分野' }, type: 'text', showInTable: true },
    { key: 'teachingLoad', label: { zh: '教学工作量', en: 'Teaching Load', ja: '担当講義数' }, type: 'text' },
  ],
  rules: {
    ratioCheck: {
      enabled: true,
      label: { zh: '行政人员占比', en: 'Admin Staff Ratio', ja: '事務職員比率' },
      numeratorCategory: 'admin',
      maxPercent: 25,
    },
    retirementAge: { enabled: true, male: 60, female: 60, defaultAge: 60, warnYears: 3 },
    spanOfControl: { minReports: 2, maxReports: 20 },
    flagOneToOne: false,
    flagEmptyUnit: true,
    budgetLabel: { zh: '核定岗位编制', en: 'Faculty/Staff Lines', ja: '定員枠' },
  },
  sampleData: {
    people,
    baselineName: { zh: '本学年现行架构', en: 'Current Academic Year', ja: '今年度 現行体制' },
    proposalName: { zh: '学科交叉建设方案', en: 'Interdisciplinary Expansion', ja: '学際強化改編案' },
    baseline,
    proposal,
  },
};
