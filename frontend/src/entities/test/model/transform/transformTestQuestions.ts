import { BackendTestResponse } from "@shared/api";
import { symbolsConstraints } from "@shared/config/symbolsConstraints";
import { Question } from "@shared/lib";


// Transform backend test response to frontend Question format
export const transformTestQuestions = (backendQuestions: BackendTestResponse['questions']): Question[] => {
    return backendQuestions.map((q) => {
      const baseQuestion = {
        id: q.id,
        title: q.title,
        type: q.type,
        score: q.score,
        required: true, // Default to required
      };
  
      switch (q.type) {
        case 'single_choice':
          return {
            ...baseQuestion,
            type: 'single_choice' as const,
            options: q.options || [],
            correct_answers: q.correct_answers,
          };
        case 'multiple_choice':
          return {
            ...baseQuestion,
            type: 'multiple_choice' as const,
            options: q.options || [],
            correct_answers: q.correct_answers,
          };
        case 'boolean':
          return {
            ...baseQuestion,
            type: 'boolean' as const,
            options: q.options,
            correct_answers: q.correct_answers,
          };
        case 'text':
          return {
            ...baseQuestion,
            type: 'text' as const,
            correct_answers: q.correct_answers,
            expectation: q.expectation,
            max_length: symbolsConstraints.vacancyQuestionTitle
          };
        case 'number':
          return {
            ...baseQuestion,
            type: 'number' as const,
            correct_answers: q.correct_answers,
          };
        default:
          throw new Error(`Unknown question type: ${q.type}`);
      }
    });
  }  