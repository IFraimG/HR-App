import { LanguageProficiency, LanguageRequirement } from "@shared/lib";

export type ResumeLanguageProficiency = LanguageProficiency

export interface ResumeLanguage extends LanguageRequirement {
  proficiency: ResumeLanguageProficiency;
}

