import { VacancyTestQuestion } from "@entities/vacancy";
import { symbolsConstraints } from "@shared/config/symbolsConstraints";

// Transform VacancyTestQuestion to backend format
export const transformQuestionToBackend = (question: VacancyTestQuestion) => {
    const baseQuestion = {
      id: question.id,
      title: question.title,
      type: question.type,
      score: question.score,
    };
  
    if (question.type === 'text') {
      return {
        ...baseQuestion,
        type: 'text' as const,
        max_length: symbolsConstraints.vacancyQuestionTitle,
        correct_answers: question.expectation != null ? [question.expectation] : null
      };
    }
  
    if (question.type === 'number') {
      return {
        ...baseQuestion,
        type: 'number' as const,
        correct_answers: question.correctAnswers,
      };
    }

    // For single_choice, multiple_choice, boolean
    return {
      ...baseQuestion,
      options: question.options,
      correct_answers: question.correctAnswers,
    };
  }