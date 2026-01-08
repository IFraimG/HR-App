import { managerVacancyKeys, VacancySummary } from "@entities/vacancy";
import { useQuery } from "@tanstack/react-query";

// Stub implementations until real API is available

const fetchVacancySummary = async (vacancyId: string): Promise<any> => {
    throw new Error(`fetchVacancySummary not implemented ${vacancyId}`);
}  

export const useVacancySummary = (vacancyId: string) => {
    const isValidVacancyId = Boolean(vacancyId && vacancyId.trim() !== '');
    return useQuery<VacancySummary>({
      queryKey: [...managerVacancyKeys.detail(vacancyId || ''), 'summary'],
      queryFn: () => fetchVacancySummary(vacancyId),
      enabled: isValidVacancyId,
      staleTime: 2 * 60 * 1000,
    });
}
  