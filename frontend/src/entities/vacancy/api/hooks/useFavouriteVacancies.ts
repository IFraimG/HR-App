import { useQuery } from '@tanstack/react-query';
import { vacancyKeys } from '@entities/vacancy';
import { Vacancy } from '@shared/lib';


export const useFavoriteVacancies = () => {
    // TODO: Implement real API endpoint for favorite vacancies
    return useQuery<Vacancy[]>({
      queryKey: [...vacancyKeys.all, 'favorites'],
      queryFn: async () => {
        // For now, return empty array until real API is implemented
        return [];
      },
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };
  