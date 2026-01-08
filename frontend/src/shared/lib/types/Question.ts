import { BooleanQuestion, MultipleChoiceQuestion, NumberQuestion, SingleChoiceQuestion, TextQuestion } from "./BaseQuestion";

// Discriminated union of all question types
export type Question =
  | SingleChoiceQuestion
  | MultipleChoiceQuestion
  | BooleanQuestion
  | TextQuestion
  | NumberQuestion;