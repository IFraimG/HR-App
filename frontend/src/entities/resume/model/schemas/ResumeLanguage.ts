
export type ResumeLanguageProficiency = 'basic' | 'intermediate' | 'advanced';

export interface ResumeLanguage {
  id: string;
  languageId: string;
  proficiency: ResumeLanguageProficiency;
}

