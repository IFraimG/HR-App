
export interface VacancySelectionPayload {
    coverLetterRange: VacancyCoverLetterRange;
    questions: VacancyTestQuestion[];
}

export interface VacancyCoverLetterRange {
    minWords: number;
    maxWords: number;
}
  
export type VacancyQuestionType =
  | 'single_choice'
  | 'boolean'
  | 'multiple_choice'
  | 'text'
  | 'number';

export interface VacancyTestQuestion {
    id: string;
    title: string;
    type: VacancyQuestionType;
    score: number;
    options?: string[];
    correctAnswers?: string[];
    maxLength?: number;
    expectation?: string
}