import { fetchManagerVacancies, ManagerVacancy, ManagerVacancyStatus } from '@entities/vacancy';
import { useQuery, keepPreviousData } from '@tanstack/react-query';

// TODO: Implement real API endpoints for these functions:
// - duplicateManagerVacancy
// - fetchVacancySummary  
// - closeManagerVacancy

export const managerVacancyKeys = {
  all: ['manager-vacancies'] as const,
  list: (status: ManagerVacancyStatus) =>
    [...managerVacancyKeys.all, 'list', status] as const,
  detail: (vacancyId: string) =>
    [...managerVacancyKeys.all, 'detail', vacancyId] as const,
};

export const useManagerVacancies = (status: ManagerVacancyStatus) => {
  return useQuery<ManagerVacancy[]>({
    queryKey: managerVacancyKeys.list(status),
    queryFn: () => fetchManagerVacancies(status),
    staleTime: 5 * 60 * 1000,
    placeholderData: keepPreviousData,
  });
}
