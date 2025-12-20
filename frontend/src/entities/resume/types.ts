export type JobSearchStatus = 'actively_looking' | 'considering_offers' | 'not_looking';

export interface CandidateProfileMini {
  id: string;
  fullName: string;
  telegram: string;
  avatarUrl?: string;
  jobSearchStatus: JobSearchStatus;
}

export interface Education {
  level: string;
  institution: string;
  faculty: string;
  specialization: string;
  graduationYear: string | number;
}

export interface WorkExperience {
  id: string;
  companyName: string;
  position: string;
  city: string;
  startDate: string;
  endDate: string;
  isCurrentJob: boolean;
  description: string;
}

export type ResumeCompensationMode = 'gross' | 'net';
export type ResumeCurrency = 'RUB' | 'USD' | 'EUR';

export interface ResumeSalaryRange {
  mode: ResumeCompensationMode;
  from?: number;
  to?: number;
  currency: ResumeCurrency;
}

export type ResumeLanguageProficiency = 'basic' | 'intermediate' | 'advanced';

export interface ResumeLanguage {
  id: string;
  languageId: string;
  proficiency: ResumeLanguageProficiency;
}

export interface Resume {
  id: string;
  title: string;
  updatedAt: string; // ISO date string
  keySkills: string[];
  weeklyStats: {
    impressions: number;
    views: number;
    trend: number[]; // 7 days of data points for sparkline (0-100 normalized)
  };
  relevantVacanciesCount: number;
  // Edit form fields
  positionTitle: string;
  salary: ResumeSalaryRange;
  employmentType: string;
  phone: string;
  email: string;
  about: string;
  citizenship: string;
  education: Education;
  skills: string[];
  languages: ResumeLanguage[];
  experiences: WorkExperience[];
}

