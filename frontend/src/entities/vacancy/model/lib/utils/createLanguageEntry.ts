import { generateLocalId } from "@shared/lib";
import { VacancyLanguageRequirement } from "@entities/vacancy"

export const createLanguageEntry = (): VacancyLanguageRequirement => ({
    id: generateLocalId(),
    languageId: '',
    proficiency: 'basic',
})