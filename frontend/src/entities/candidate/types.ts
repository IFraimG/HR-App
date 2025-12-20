import type { Candidate, Resume } from '../user/types';

export interface CandidateProfile extends Candidate {
  resumes: Resume[];
  applications: Application[];
}

export interface Application {
  id: string;
  candidateId: string;
  vacancyId: string;
  status: 'pending' | 'reviewed' | 'accepted' | 'rejected';
  resumeId: string;
  createdAt: string;
  updatedAt: string;
}

export type CandidateWorkFormat = 'office' | 'remote' | 'hybrid';

export type CandidateWorkSchedule = 'full_time' | 'part_time' | 'flexible';

export type CandidateExperienceLevel = 'junior' | 'middle' | 'senior' | 'lead';

export interface CandidateListItem {
  id: string;
  fullName: string;
  position: string;
  city: string;
  workFormat: CandidateWorkFormat;
  workSchedule: CandidateWorkSchedule;
  experienceLevel: CandidateExperienceLevel;
  skills: string[];
  resumeUrl?: string;
}

export interface CandidateFilters {
  search: string;
  city: string;
  workFormat: CandidateWorkFormat | '';
  workSchedule: CandidateWorkSchedule | '';
  experienceLevel: CandidateExperienceLevel | '';
  skills: string[];
  page: number;
  pageSize: number;
}

export interface CandidateListResponse {
  items: CandidateListItem[];
  total: number;
  page: number;
  pageSize: number;
}

