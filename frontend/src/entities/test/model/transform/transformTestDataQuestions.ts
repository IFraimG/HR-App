import { symbolsConstraints } from "@shared/config/symbolsConstraints";
import { Question } from "@shared/lib";

// Transform questions from vacancy test_data to frontend Question format
export const transformTestDataQuestions = (testData?: Record<string, any>): Question[] => {
    if (!testData?.questions || !Array.isArray(testData.questions)) {
      return [];
    }
  
    return testData.questions.map((q: any) => {
      const baseQuestion = {
        id: q.id || `q-${Date.now()}-${Math.random()}`,
        title: q.title || '',
        type: q.type || 'text',
        score: q.score || 0,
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
            options: q.options || ['Да', 'Нет'],
            correct_answers: q.correct_answers,
          };
        case 'text':
          return {
            ...baseQuestion,
            type: 'text' as const,
            expectation: q.expectation,
            correct_answers: q.correct_answers,
            max_length: symbolsConstraints.vacancyQuestionTitle,
          };
        case 'number':
          return {
            ...baseQuestion,
            type: 'number' as const,
            correct_answers: q.correct_answers,
          };
        default:
          // Fallback to text if type is unknown
          return {
            ...baseQuestion,
            type: 'text' as const,
            max_length: symbolsConstraints.vacancyQuestionTitle,
          };
      }
    });
  }  