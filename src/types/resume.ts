export interface ResumeExperienceV1 {
  period: string;
  description: string;
  isCurrent?: boolean;
}

export interface ResumeRecordInput {
  employeeId: string;
  name: string;
  englishName?: string;
  department?: string;
  title?: string;
  level?: string;
  category?: string;
  gender?: 'M' | 'F' | 'Other' | '';
  birthDate?: string;
  joinDate?: string;
  education?: string;
  major?: string;
  location?: string;
  email?: string;
  phone?: string;
  photo?: string;
  tags?: string[];
  experience?: ResumeExperienceV1[];
  certifications?: string;
  awards?: string;
  source?: string;
  notes?: string;
  customFields?: Record<string, string>;
}

export interface ResumeBatchPayload {
  schemaVersion: '1.0' | '2.0';
  templateId?: string;
  generatedAt?: string;
  people: ResumeRecordInput[];
}

export interface ResumePreviewItem {
  record: ResumeRecordInput;
  status: 'new' | 'duplicate_id' | 'same_name';
  existingPersonId?: string;
}

export interface ResumeValidationResult {
  valid: boolean;
  schemaVersion?: '1.0' | '2.0';
  errors: string[];
  items: ResumePreviewItem[];
}
