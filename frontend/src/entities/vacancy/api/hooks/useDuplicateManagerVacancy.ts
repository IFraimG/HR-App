import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ManagerVacancy, managerVacancyKeys } from "@entities/vacancy";

// Stub implementations until real API is available
const duplicateManagerVacancy = async (vacancyId: string): Promise<any> => {
    throw new Error(`duplicateManagerVacancy not implemented ${vacancyId}`);
}

export const useDuplicateManagerVacancy = () => {
    const queryClient = useQueryClient();
  
    return useMutation({
      mutationFn: duplicateManagerVacancy,
      onMutate: async () => {
        await queryClient.cancelQueries({ queryKey: managerVacancyKeys.list('active') });
  
        const previousActive = queryClient.getQueryData<ManagerVacancy[]>(
          managerVacancyKeys.list('active')
        );
  
        return { previousActive };
      },
      onSuccess: (newVacancy) => {
        queryClient.setQueryData<ManagerVacancy[]>(
          managerVacancyKeys.list('active'),
          (old) => (old ? [newVacancy, ...old] : [newVacancy])
        );
      },
      onError: (_error, _vars, context) => {
        if (context?.previousActive) {
          queryClient.setQueryData(managerVacancyKeys.list('active'), context.previousActive);
        }
      },
      onSettled: () => {
        queryClient.invalidateQueries({ queryKey: managerVacancyKeys.list('active') });
      },
    });
}