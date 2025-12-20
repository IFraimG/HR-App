import { useQuery } from '@tanstack/react-query';
import { fetchVacancyDetails } from '../api/vacanciesApi';
import type { Vacancy } from '../types';

export const vacancyKeys = {
  all: ['vacancies'] as const,
  detail: (id: string) => [...vacancyKeys.all, id] as const,
  list: (filters?: unknown) => [...vacancyKeys.all, 'list', filters] as const,
};

export const useVacancy = (id: string) => {
  return useQuery<Vacancy>({
    queryKey: vacancyKeys.detail(id),
    queryFn: () => fetchVacancyDetails(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

