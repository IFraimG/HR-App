import { useQuery } from '@tanstack/react-query';
import { vacancyKeys, fetchVacancies } from '@entities/vacancy'
import { Vacancy } from '@shared/lib';


export const useSimilarVacancies = (vacancyId: string) => {
  // TODO: Implement real API endpoint for similar vacancies
  return useQuery<Vacancy[]>({
    queryKey: [...vacancyKeys.all, 'similar', vacancyId],
    queryFn: async () => {
      // For now, return all vacancies until real API is implemented
      return fetchVacancies();
    },
    enabled: !!vacancyId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};





