import { CandidateExperienceLevel, CandidateWorkFormat, CandidateWorkSchedule } from "./CandidateListItem";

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
  