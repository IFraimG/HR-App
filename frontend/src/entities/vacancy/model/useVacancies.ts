import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { vacancyKeys } from './useVacancy';
import { fetchVacancies } from '../api/vacanciesApi';
// Note: fetchFavoriteVacancies removed - favorites functionality needs to be implemented via real API
import type { Vacancy } from '../types';

export const useVacancies = () => {
  return useQuery<Vacancy[]>({
    queryKey: vacancyKeys.list(),
    queryFn: fetchVacancies,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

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

export const useToggleFavorite = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (vacancyId: string) => {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 300));
      return vacancyId;
    },
    onMutate: async (vacancyId: string) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: vacancyKeys.list() });
      await queryClient.cancelQueries({ queryKey: vacancyKeys.detail(vacancyId) });
      await queryClient.cancelQueries({ queryKey: [...vacancyKeys.all, 'favorites'] });

      // Snapshot the previous values
      const previousVacancies = queryClient.getQueryData<Vacancy[]>(vacancyKeys.list());
      const previousVacancy = queryClient.getQueryData<Vacancy>(vacancyKeys.detail(vacancyId));
      const previousFavorites = queryClient.getQueryData<Vacancy[]>([...vacancyKeys.all, 'favorites']);

      // Optimistically update list
      if (previousVacancies) {
        queryClient.setQueryData<Vacancy[]>(vacancyKeys.list(), (old) => {
          if (!old) return old;
          return old.map((vacancy) =>
            vacancy.id === vacancyId
              ? { ...vacancy, isFavorite: !vacancy.isFavorite }
              : vacancy
          );
        });
      }

      // Optimistically update detail
      if (previousVacancy) {
        queryClient.setQueryData<Vacancy>(vacancyKeys.detail(vacancyId), (old) => {
          if (!old) return old;
          return { ...old, isFavorite: !old.isFavorite };
        });
      }

      // Optimistically update favorites list
      if (previousFavorites) {
        // Try to find vacancy from various sources
        const vacancyFromFavorites = previousFavorites.find((v) => v.id === vacancyId);
        const vacancy = previousVacancy || previousVacancies?.find((v) => v.id === vacancyId) || vacancyFromFavorites;
        
        if (vacancy) {
          const isCurrentlyFavorite = vacancy.isFavorite;
          queryClient.setQueryData<Vacancy[]>([...vacancyKeys.all, 'favorites'], (old) => {
            if (!old) return old;
            if (isCurrentlyFavorite) {
              // Remove from favorites
              return old.filter((v) => v.id !== vacancyId);
            } else {
              // Add to favorites (avoid duplicates)
              if (old.some((v) => v.id === vacancyId)) {
                return old;
              }
              return [...old, { ...vacancy, isFavorite: true }];
            }
          });
        } else {
          // If we can't find the vacancy, just filter it out if it exists in favorites
          // This handles the case where we're removing a favorite
          queryClient.setQueryData<Vacancy[]>([...vacancyKeys.all, 'favorites'], (old) => {
            if (!old) return old;
            return old.filter((v) => v.id !== vacancyId);
          });
        }
      }

      return { previousVacancies, previousVacancy, previousFavorites };
    },
    onError: (err, vacancyId, context) => {
      // Rollback on error
      if (context?.previousVacancies) {
        queryClient.setQueryData(vacancyKeys.list(), context.previousVacancies);
      }
      if (context?.previousVacancy) {
        queryClient.setQueryData(vacancyKeys.detail(vacancyId), context.previousVacancy);
      }
      if (context?.previousFavorites) {
        queryClient.setQueryData([...vacancyKeys.all, 'favorites'], context.previousFavorites);
      }
    },
    onSettled: (_, __, vacancyId) => {
      // Refetch after mutation
      queryClient.invalidateQueries({ queryKey: vacancyKeys.list() });
      queryClient.invalidateQueries({ queryKey: vacancyKeys.detail(vacancyId) });
      queryClient.invalidateQueries({ queryKey: [...vacancyKeys.all, 'favorites'] });
    },
  });
};

