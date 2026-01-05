import { useMutation, useQueryClient } from "@tanstack/react-query";
import { rejectCandidate, managerVacancyKeys } from "@entities/vacancy";

export const useRejectCandidate = () => {
    const queryClient = useQueryClient();
  
    return useMutation({
      mutationFn: ({ vacancyId, candidateId }: { vacancyId: string; candidateId: string }) =>
        rejectCandidate(vacancyId, candidateId),
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({
          queryKey: [...managerVacancyKeys.detail(variables.vacancyId), 'candidates'],
        });
      },
    });
}  