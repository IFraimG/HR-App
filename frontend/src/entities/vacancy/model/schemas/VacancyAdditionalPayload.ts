import { LanguageProficiency, LanguageRequirement } from "@shared/lib";

export interface VacancyAdditionalPayload {
    employmentType: VacancyEmploymentType;
    languages: VacancyLanguageRequirement[];
}

export type VacancyEmploymentType =
  | 'full_time'
  | 'part_time'
  | 'project'
  | 'volunteer'
  | 'internship';

export type VacancyLanguageProficiency = LanguageProficiency

export interface VacancyLanguageRequirement extends LanguageRequirement {
  proficiency: VacancyLanguageProficiency
 
}