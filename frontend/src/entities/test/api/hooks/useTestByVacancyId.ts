import { testKeys, fetchTestByVacancyId } from "@entities/test";
import { Question } from "@shared/lib";
import { useQuery } from "@tanstack/react-query";

// Hook to fetch test questions for a vacancy
export const useTestByVacancyId = (vacancyId: string) => {
    return useQuery<Question[]>({
      queryKey: testKeys.byVacancy(vacancyId),
      queryFn: () => fetchTestByVacancyId(vacancyId),
      enabled: !!vacancyId,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
}