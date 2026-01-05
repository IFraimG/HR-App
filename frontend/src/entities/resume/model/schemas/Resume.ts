import { Education, ResumeLanguage, WorkExperience } from "@entities/resume";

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
  
export interface ResumeSalaryRange {
    mode: ResumeCompensationMode;
    from?: number;
    to?: number;
    currency: ResumeCurrency;
}

export type ResumeCompensationMode = 'gross' | 'net';

export type ResumeCurrency = 'RUB' | 'USD' | 'EUR';
