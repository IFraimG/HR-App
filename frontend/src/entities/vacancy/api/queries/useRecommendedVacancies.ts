import { useQuery } from '@tanstack/react-query';
import { Vacancy, vacancyKeys, fetchVacancies } from '@entities/vacancy'

export const useRecommendedVacancies = () => {
  // TODO: Implement real API endpoint for recommended vacancies
  return useQuery<Vacancy[]>({
    queryKey: [...vacancyKeys.all, 'recommended'],
    queryFn: fetchVacancies,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

