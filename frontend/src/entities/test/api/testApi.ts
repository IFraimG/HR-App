import type { Question, TestSubmissionPayload, TestAttempt } from '../types';
import type { VacancyTestQuestion } from '@entities/vacancy';
import { apiClient } from '@shared/config/api';

// Backend test response structure
interface BackendTestResponse {
  id: number;
  vacancy_id?: number;
  created_by_user_id: number;
  title: string;
  description?: string;
  questions: Array<{
    id: string;
    title: string;
    type: 'single_choice' | 'boolean' | 'multiple_choice' | 'text' | 'number';
    options?: string[];
    correct_answers?: string[];
    score: number;
    max_length?: number;
  }>;
  time_limit_minutes?: number;
  is_active: boolean;
  passing_score?: number;
  expires_at?: string;
  max_applications?: number;
  created_at: string;
  updated_at?: string;
}

// Transform backend test response to frontend Question format
const transformTestQuestions = (backendQuestions: BackendTestResponse['questions']): Question[] => {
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
          max_length: q.max_length,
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
};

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
          max_length: q.max_length || q.maxLength,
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
          max_length: q.max_length || q.maxLength || 300,
        };
    }
  });
};

// Fetch test by test_id
export const fetchTestById = async (testId: number): Promise<Question[]> => {
  const { data } = await apiClient.get<BackendTestResponse>(`/tests/${testId}`);
  return transformTestQuestions(data.questions);
};

// Fetch test questions for a vacancy
// Note: This function first fetches the vacancy to get test_id, then fetches the test
export const fetchTestByVacancyId = async (vacancyId: string): Promise<Question[]> => {
  // First, get the vacancy to find test_id
  const { data: vacancy } = await apiClient.get<{ test_id?: number }>(`/vacancies/${vacancyId}`);
  
  if (!vacancy?.test_id) {
    return [];
  }
  
  // Then fetch the test by test_id
  const { data: test } = await apiClient.get<BackendTestResponse>(`/tests/${vacancy.test_id}`);
  return transformTestQuestions(test.questions);
};

// Submit test answers
export const submitTest = async (
  testId: number,
  payload: TestSubmissionPayload
): Promise<TestAttempt> => {
  const { data } = await apiClient.post<TestAttempt>(
    `/tests/${testId}/submit`,
    {
      test_id: testId,
      answers: payload.answers.map((answer) => ({
        question_id: answer.questionId,
        answer: answer.value,
      })),
    }
  );
  return data;
};

// Backend test create payload structure
interface TestCreatePayload {
  vacancy_id?: number;
  title: string;
  description?: string;
  questions: Array<{
    id: string;
    title: string;
    type: 'single_choice' | 'boolean' | 'multiple_choice' | 'text' | 'number';
    options?: string[];
    correct_answers?: string[];
    score: number;
    max_length?: number;
  }>;
  time_limit_minutes?: number;
  is_active?: boolean;
  passing_score?: number;
  expires_at?: string;
  max_applications?: number;
}

// Transform VacancyTestQuestion to backend format
const transformQuestionToBackend = (question: VacancyTestQuestion) => {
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
      max_length: question.maxLength,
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
};

// Create test for a vacancy
export const createTest = async (
  vacancyId: number,
  questions: VacancyTestQuestion[],
  title?: string
): Promise<BackendTestResponse> => {
  // Transform questions to backend format
  const backendQuestions = questions.map(transformQuestionToBackend);

  // Prepare payload
  const payload: TestCreatePayload = {
    vacancy_id: vacancyId,
    title: title || 'Тест для вакансии',
    questions: backendQuestions,
    is_active: true,
  };

  // API call
  const { data } = await apiClient.post<BackendTestResponse>('/tests', payload);
  return data;
};

