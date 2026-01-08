import { useQuery } from '@tanstack/react-query';
import { vacancyKeys, fetchVacancies } from '@entities/vacancy'
import { Vacancy } from '@shared/lib';

export const useRecommendedVacancies = () => {
  // TODO: Implement real API endpoint for recommended vacancies
  return useQuery<Vacancy[]>({
    queryKey: [...vacancyKeys.all, 'recommended'],
    queryFn: fetchVacancies,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

