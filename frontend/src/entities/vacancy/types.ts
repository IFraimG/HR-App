export interface Organization {
  id: string;
  name: string;
  logo?: string;
  industry?: string;
  size?: string;
  website?: string;
  location?: string;
}

export interface Location {
  city: string;
  address?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface Vacancy {
  id: string;
  title: string;
  description: string;
  descriptionHtml?: string;
  requirements: string[];
  organizationId: string;
  organizationName?: string;
  organization?: Organization;
  salaryLabel: string;
  salaryInfo?: {
    from: number;
    to: number;
    currency: 'RUB' | 'EUR' | 'USD';
    type: 'gross' | 'net';
  };
  district: string;
  isFavorite: boolean;
  status: 'draft' | 'published' | 'closed';
  createdAt: string;
  updatedAt: string;
  // Extended fields for details page
  experience?: string; // e.g. "3–6 лет"
  employmentType?: string; // e.g. "Полная занятость" / "Частичная занятость"
  contractType?: string; // Оформление, e.g. "Оформление по ТК РФ"
  schedule?: string; // e.g. "Полный день"
  workingHours?: string; // e.g. "с 9:00 до 18:00"
  workFormat?: string; // e.g. "Офис", "Удаленно", "Гибрид"
  publicationDate?: string;
  keySkills?: string[];
  location?: Location;
  test_id?: number;
  test_data?: Record<string, any>;
}

export interface VacancyFilters {
  search?: string;
  organizationId?: string;
  status?: Vacancy['status'];
}

export type ManagerVacancyStatus = 'active' | 'archived' | 'closed';

export interface ManagerVacancy {
  id: string;
  title: string;
  status: ManagerVacancyStatus;
  viewsCount: number;
  responsesCount: number;
  expiresAt: string;
  publicationDate?: string;
  testLink: string;
}

export type VacancyCompensationMode = 'gross' | 'net';
export type VacancyCurrency = 'RUB' | 'USD' | 'EUR';

export interface VacancySalaryRange {
  mode: VacancyCompensationMode;
  from?: number;
  to?: number;
  currency: VacancyCurrency;
}

export type VacancyExperienceLevel =
  | 'no_experience'
  | 'intern'
  | 'one_three'
  | 'three_six'
  | 'six_plus';

export interface VacancySkill {
  id: string;
  name: string;
}

export type VacancyEmploymentType =
  | 'full_time'
  | 'part_time'
  | 'project'
  | 'volunteer'
  | 'internship';

export type VacancyLanguageProficiency = 'basic' | 'intermediate' | 'advanced';

export interface VacancyLanguageOption {
  id: string;
  label: string;
}

export interface VacancyLanguageRequirement {
  id: string;
  languageId: string;
  proficiency: VacancyLanguageProficiency;
}

export interface VacancyCoverLetterRange {
  minWords: number;
  maxWords: number;
}

export type VacancyQuestionType =
  | 'single_choice'
  | 'boolean'
  | 'multiple_choice'
  | 'text'
  | 'number';

export interface VacancyTestQuestion {
  id: string;
  title: string;
  type: VacancyQuestionType;
  score: number;
  options?: string[];
  correctAnswers?: string[];
  maxLength?: number;
}

export interface VacancyMainInfoPayload {
  title: string;
  city: string;
  salary: VacancySalaryRange;
  address?: string;
  hideAddress: boolean;
  experience: VacancyExperienceLevel;
  description: string;
  skills: VacancySkill[];
}

export interface VacancyContactsPayload {
  managerId: string;
  managerName?: string;
  email: string;
  phone: string;
}

export interface VacancyAdditionalPayload {
  employmentType: VacancyEmploymentType;
  languages: VacancyLanguageRequirement[];
}

export interface VacancySelectionPayload {
  coverLetterRange: VacancyCoverLetterRange;
  questions: VacancyTestQuestion[];
}

export interface CreateVacancyPayload {
  mainInfo: VacancyMainInfoPayload;
  contacts: VacancyContactsPayload;
  additional: VacancyAdditionalPayload;
  selection: VacancySelectionPayload;
}

export interface VacancyManagerOption {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface RankedCandidate {
  id: string;
  fullName: string;
  age: number | null;
  level: 'Junior' | 'Middle' | 'Senior' | string;
  experienceYears: number | null;
  experienceMonths: number | null;
  overallScore: number;
  matchScore: number;
  testScore?: { earned: number; total: number } | null;
  coverLetter?: string | null;
  reason?: string | null;
  isFavorite?: boolean;
  resumeId?: number;
  status: string;
  archived: boolean;
}

export interface VacancySummary {
  viewsCount: number;
  responsesCount: number;
  completedTestCount: number;
  passedTestCount: number;
  averageTestScore: number | null;
}

