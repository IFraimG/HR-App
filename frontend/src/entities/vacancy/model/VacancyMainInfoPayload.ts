import { VacancySalaryRange } from "./VacancySalaryRange";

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

