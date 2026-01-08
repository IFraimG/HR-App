
export interface LanguageRequirement {
    id: string;
    languageId: string;
    proficiency: LanguageProficiency
}

export type LanguageProficiency = 'basic' | 'intermediate' | 'advanced';
