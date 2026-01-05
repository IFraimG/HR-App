import { useQuery } from "@tanstack/react-query";
import { fetchRankedCandidates, managerVacancyKeys, RankedCandidate } from "@entities/vacancy";


export const useRankedCandidates = (vacancyId: string) => {
    const safeVacancyId = vacancyId || '';
    const isValidVacancyId = Boolean(safeVacancyId && safeVacancyId.trim() !== '');
    return useQuery<RankedCandidate[]>({
      queryKey: [...managerVacancyKeys.detail(safeVacancyId), 'candidates'],
      queryFn: () => fetchRankedCandidates(safeVacancyId),
      enabled: isValidVacancyId,
      staleTime: 2 * 60 * 1000,
    });
}