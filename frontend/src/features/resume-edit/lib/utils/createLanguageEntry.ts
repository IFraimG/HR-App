import { ResumeLanguage } from "@entities/resume";
import { generateLocalId } from "./generateLocalId";


export const createLanguageEntry = (): ResumeLanguage => ({
    id: generateLocalId(),
    languageId: '',
    proficiency: 'basic',
})