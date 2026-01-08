import { VacancyCoverLetterRange } from "@entities/vacancy";

export type SectionKey = 'mainInfo' | 'contacts' | 'additional' | 'selection';

export interface SectionErrors {
    [key: string]: string;
}

export const COVER_LETTER_OPTIONS: { label: string; range: VacancyCoverLetterRange }[] = [
    { label: '60–100', range: { minWords: 60, maxWords: 100 } },
    { label: '100–150', range: { minWords: 100, maxWords: 150 } },
    { label: '150–200', range: { minWords: 150, maxWords: 200 } },
]

export const BOOLEAN_CHOICES: string[] = ['Да', 'Нет']
