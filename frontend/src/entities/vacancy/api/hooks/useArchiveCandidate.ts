import { useMutation, useQueryClient } from "@tanstack/react-query";
import { archiveCandidate, managerVacancyKeys } from "@entities/vacancy"


export const useArchiveCandidate = () => {
    const queryClient = useQueryClient();
  
    return useMutation({
      mutationFn: ({ vacancyId, candidateId }: { vacancyId: string; candidateId: string }) =>
        archiveCandidate(vacancyId, candidateId),
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({
          queryKey: [...managerVacancyKeys.detail(variables.vacancyId), 'candidates'],
        });
      },
    });
}