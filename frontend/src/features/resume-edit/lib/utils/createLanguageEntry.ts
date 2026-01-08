import { ResumeLanguage } from "@entities/resume";
import { generateLocalId } from "@shared/lib";


export const createLanguageEntry = (): ResumeLanguage => ({
    id: generateLocalId(),
    languageId: '',
    proficiency: 'basic',
})