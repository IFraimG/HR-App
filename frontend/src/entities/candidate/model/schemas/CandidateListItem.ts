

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
  