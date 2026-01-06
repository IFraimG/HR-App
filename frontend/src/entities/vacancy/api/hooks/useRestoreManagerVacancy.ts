import { useMutation, useQueryClient } from "@tanstack/react-query";
import { restoreManagerVacancy } from "../requests";
import { managerVacancyKeys } from "./useManagerVacancies";
import { ManagerVacancy } from "@entities/vacancy/model/schemas";

export const useRestoreManagerVacancy = () => {
    const queryClient = useQueryClient();
  
    return useMutation({
      mutationFn: restoreManagerVacancy,
      onMutate: async (vacancyId: string) => {
        await queryClient.cancelQueries({ queryKey: managerVacancyKeys.list('active') });
        await queryClient.cancelQueries({ queryKey: managerVacancyKeys.list('archived') });
  
        const previousActive = queryClient.getQueryData<ManagerVacancy[]>(
          managerVacancyKeys.list('active')
        );
        const previousArchived = queryClient.getQueryData<ManagerVacancy[]>(
          managerVacancyKeys.list('archived')
        );
  
        queryClient.setQueryData<ManagerVacancy[]>(
          managerVacancyKeys.list('archived'),
          (old) => old?.filter((vacancy) => vacancy.id !== vacancyId) ?? []
        );
  
        const restoredVacancy = previousArchived?.find((vacancy) => vacancy.id === vacancyId);
        if (restoredVacancy) {
          queryClient.setQueryData<ManagerVacancy[]>(
            managerVacancyKeys.list('active'),
            (old) => [{ ...restoredVacancy, status: 'active' }, ...(old ?? [])]
          );
        }
  
        return { previousActive, previousArchived };
      },
      onError: (_error, _vars, context) => {
        if (context?.previousActive) {
          queryClient.setQueryData(managerVacancyKeys.list('active'), context.previousActive);
        }
        if (context?.previousArchived) {
          queryClient.setQueryData(managerVacancyKeys.list('archived'), context.previousArchived);
        }
      },
      onSettled: () => {
        queryClient.invalidateQueries({ queryKey: managerVacancyKeys.list('active') });
        queryClient.invalidateQueries({ queryKey: managerVacancyKeys.list('archived') });
      },
    });
}  