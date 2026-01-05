import { useQuery } from '@tanstack/react-query';

// Note: fetchFavoriteVacancies removed - favorites functionality needs to be implemented via real API
import { Vacancy, vacancyKeys, fetchVacancies } from '@entities/vacancy'

// Получение всех вакансий

export const useVacancies = () => {
  return useQuery<Vacancy[]>({
    queryKey: vacancyKeys.list(),
    queryFn: fetchVacancies,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

