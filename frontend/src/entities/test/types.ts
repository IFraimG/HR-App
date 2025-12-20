// Base question fields (all types share these)
interface BaseQuestion {
  id: string;
  title: string;
  type: 'single_choice' | 'boolean' | 'multiple_choice' | 'text' | 'number';
  score: number;
  required?: boolean;
}

// Question type-specific fields
export interface SingleChoiceQuestion extends BaseQuestion {
  type: 'single_choice';
  options: string[];
  correct_answers?: string[];
}

export interface MultipleChoiceQuestion extends BaseQuestion {
  type: 'multiple_choice';
  options: string[];
  correct_answers?: string[];
}

export interface BooleanQuestion extends BaseQuestion {
  type: 'boolean';
  options?: string[]; // Optional, can be ["Да", "Нет"] or similar
  correct_answers?: string[]; // ["true"] or ["false"]
}

export interface TextQuestion extends BaseQuestion {
  type: 'text';
  max_length?: number;
  correct_answers?: never; // Text questions are not auto-gradable
}

export interface NumberQuestion extends BaseQuestion {
  type: 'number';
  correct_answers?: string[]; // Array of string numbers for comparison
}

// Discriminated union of all question types
export type Question =
  | SingleChoiceQuestion
  | MultipleChoiceQuestion
  | BooleanQuestion
  | TextQuestion
  | NumberQuestion;

// Candidate's answer payload
export interface Answer {
  questionId: string;
  value: string | string[] | boolean | number;
}

// Test submission payload
export interface TestSubmissionPayload {
  testId: number;
  vacancyId: string;
  answers: Answer[];
}

// Test attempt (for backend response)
export interface TestAttempt {
  id: string;
  testId: string;
  vacancyId: string;
  candidateId: string;
  answers: Answer[];
  score?: number;
  completedAt?: string;
  startedAt: string;
}

