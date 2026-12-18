export type Locale = 'zh' | 'en' | 'ja';

export interface LocalizedText {
  zh: string;
  en: string;
  ja: string;
}

export type TextOrLocalized = string | LocalizedText;

export interface HierarchyLevel {
  id: string;
  label: LocalizedText;
  shortLabel: LocalizedText;
  color: string;
  defaultSlotRole: LocalizedText;
  allowSuccessors?: boolean;
  showBudget?: boolean;
  order: number;
}

export interface HeadcountCategory {
  id: string;
  label: LocalizedText;
  color: string;
  countsTowardTotal: boolean;
  countsTowardRatioNumerator?: boolean;
}

export interface CustomFieldDef {
  key: string;
  label: LocalizedText;
  type: 'text' | 'select' | 'date' | 'number';
  options?: Array<{ value: string; label: LocalizedText }>;
  placeholder?: LocalizedText;
  showInTable?: boolean;
}

export interface TemplateRules {
  ratioCheck?: {
    enabled: boolean;
    label: LocalizedText;
    numeratorCategory: string;
    maxPercent: number;
  };
  retirementAge?: {
    enabled: boolean;
    male: number;
    female: number;
    defaultAge: number;
    warnYears: number;
  };
  spanOfControl?: {
    minReports: number;
    maxReports: number;
  };
  flagOneToOne?: boolean;
  flagEmptyUnit?: boolean;
  budgetLabel: LocalizedText;
}

export interface ExperienceItem {
  id: string;
  period: string;
  description: string;
  isCurrent?: boolean;
}

export interface Person {
  id: string;
  employeeId?: string;
  name: string;
  englishName?: string;
  kind: 'staff' | 'tbd';
  level: string;
  category: string; // Maps to HeadcountCategory.id
  department?: string;
  title?: string;
  gender?: 'M' | 'F' | 'Other' | '';
  birthDate?: string; // YYYY-MM or YYYY-MM-DD
  joinDate?: string; // YYYY-MM or YYYY-MM-DD
  education?: string;
  major?: string;
  location?: string;
  email?: string;
  phone?: string;
  photo?: string; // data URL or URL
  tags: string[];
  certifications?: string;
  awards?: string;
  notes?: string;
  source?: string;
  experience: ExperienceItem[];
  customFields: Record<string, string>;
}

export interface OrgSlot {
  id: string;
  role: string;
  personId: string | null;
  concurrent?: boolean; // 兼任
}

export interface OrgMember {
  personId: string;
  role?: string;
  concurrent?: boolean; // 兼职 (不重复计人数)
}

export type SuccessionReadiness = 'now' | 'mid' | 'far';

export interface OrgNode {
  id: string;
  name: string;
  levelId: string;
  children: string[];
  slots: OrgSlot[];
  members: OrgMember[];
  successors: Array<{ personId: string; readiness: SuccessionReadiness }>;
  budget?: number; // Planned headcount (中计/编制)
  extraHeadcount?: number; // Unlisted frontline/contingent headcount
  excludeFromBudget?: boolean;
  notes?: string;
  exceptionReason?: string;
  isNew?: boolean;
}

export interface OrgData {
  rootId: string;
  nodes: Record<string, OrgNode>;
  pool: string[]; // Unassigned person IDs
}

export interface Scenario {
  id: string;
  name: string;
  description?: string;
  locked?: boolean; // Baseline read-only scenario
  createdAt: number;
  updatedAt: number;
  data: OrgData;
}

export interface OrgTemplate {
  id: string;
  version: string;
  name: LocalizedText;
  region: LocalizedText;
  description: LocalizedText;
  icon: string;
  accentColor: string;
  levels: HierarchyLevel[];
  ranks: Array<{ id: string; label: LocalizedText; isManagement: boolean }>;
  categories: HeadcountCategory[];
  customFields: CustomFieldDef[];
  rules: TemplateRules;
  sampleData: {
    people: Record<string, Person>;
    baselineName: LocalizedText;
    proposalName: LocalizedText;
    baseline: OrgData;
    proposal: OrgData;
  };
}

export interface OrgWorkspaceState {
  schemaVersion: 2;
  templateId: string;
  customTemplates: Record<string, OrgTemplate>;
  scenarios: Scenario[];
  activeScenarioId: string;
  baselineScenarioId: string;
  people: Record<string, Person>;
  rulesOverride?: Partial<TemplateRules>;
  dirtyCount: number;
  lastExportAt?: number;
}

export type DiagnosticSeverity = 'error' | 'warning' | 'info';

export type DiagnosticGroup =
  | 'vacancy'
  | 'budget'
  | 'ratio'
  | 'span'
  | 'retirement'
  | 'succession'
  | 'structure'
  | 'data';

export interface DiagnosticItem {
  id: string;
  group: DiagnosticGroup;
  severity: DiagnosticSeverity;
  nodeId?: string;
  personId?: string;
  title: string;
  detail?: string;
}
