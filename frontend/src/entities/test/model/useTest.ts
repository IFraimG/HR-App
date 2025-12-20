import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchTestByVacancyId, fetchTestById, submitTest, createTest } from '../api/testApi';
import type { Question, TestSubmissionPayload, TestAttempt } from '../types';
import type { VacancyTestQuestion } from '@entities/vacancy';

export const testKeys = {
  all: ['tests'] as const,
  byVacancy: (vacancyId: string) => [...testKeys.all, 'vacancy', vacancyId] as const,
  byId: (testId: number) => [...testKeys.all, 'id', testId] as const,
  attempts: (vacancyId: string) => [...testKeys.all, 'attempts', vacancyId] as const,
};

// Hook to fetch test questions by test_id
export const useTestById = (testId?: number) => {
  return useQuery<Question[]>({
    queryKey: testKeys.byId(testId!),
    queryFn: () => fetchTestById(testId!),
    enabled: !!testId && testId > 0,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Hook to fetch test questions for a vacancy
export const useTestByVacancyId = (vacancyId: string) => {
  return useQuery<Question[]>({
    queryKey: testKeys.byVacancy(vacancyId),
    queryFn: () => fetchTestByVacancyId(vacancyId),
    enabled: !!vacancyId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Hook to submit test answers
export const useSubmitTest = () => {
  const queryClient = useQueryClient();

  return useMutation<TestAttempt, Error, TestSubmissionPayload>({
    mutationFn: (payload) => submitTest(payload.testId, payload),
    onSuccess: (data, variables) => {
      // Invalidate test queries for this vacancy
      queryClient.invalidateQueries({ queryKey: testKeys.byVacancy(variables.vacancyId) });
      queryClient.invalidateQueries({ queryKey: testKeys.attempts(variables.vacancyId) });
    },
  });
};

// Hook to create test for a vacancy
export const useCreateTest = () => {
  const queryClient = useQueryClient();

  return useMutation<
    Awaited<ReturnType<typeof createTest>>,
    Error,
    { vacancyId: number; questions: VacancyTestQuestion[]; title?: string }
  >({
    mutationFn: ({ vacancyId, questions, title }) => createTest(vacancyId, questions, title),
    onSuccess: (data) => {
      // Invalidate test queries for this vacancy
      if (data.vacancy_id) {
        queryClient.invalidateQueries({ queryKey: testKeys.byVacancy(String(data.vacancy_id)) });
      }
    },
  });
};


