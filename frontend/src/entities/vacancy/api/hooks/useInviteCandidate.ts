import { useMutation, useQueryClient } from "@tanstack/react-query";
import { inviteCandidate, managerVacancyKeys } from "@entities/vacancy";


export const useInviteCandidate = () => {
    const queryClient = useQueryClient();
  
    return useMutation({
      mutationFn: ({ vacancyId, candidateId }: { vacancyId: string; candidateId: string }) =>
        inviteCandidate(vacancyId, candidateId),
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({
          queryKey: [...managerVacancyKeys.detail(variables.vacancyId), 'candidates'],
        });
      },
    });
}
  