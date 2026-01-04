export interface Location {
  city: string;
  address?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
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

export interface VacancyLanguageOption {
  id: string;
  label: string;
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

