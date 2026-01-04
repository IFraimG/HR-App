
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

export type VacancyLanguageProficiency = 'basic' | 'intermediate' | 'advanced';

export interface VacancyLanguageRequirement {
    id: string;
    languageId: string;
    proficiency: VacancyLanguageProficiency;
}