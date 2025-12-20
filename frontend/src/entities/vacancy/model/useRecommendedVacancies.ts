import { useQuery } from '@tanstack/react-query';
import { vacancyKeys } from './useVacancy';
import { fetchVacancies } from '../api/vacanciesApi';
import type { Vacancy } from '../types';

export const useRecommendedVacancies = () => {
  // TODO: Implement real API endpoint for recommended vacancies
  return useQuery<Vacancy[]>({
    queryKey: [...vacancyKeys.all, 'recommended'],
    queryFn: fetchVacancies,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

