import { useQuery } from '@tanstack/react-query';

// Note: fetchFavoriteVacancies removed - favorites functionality needs to be implemented via real API
import { vacancyKeys, fetchVacancies } from '@entities/vacancy'
import { Vacancy } from '@shared/lib';

// Получение всех вакансий

export const useVacancies = () => {
  return useQuery<Vacancy[]>({
    queryKey: vacancyKeys.list(),
    queryFn: fetchVacancies,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

