import { useMutation, useQueryClient } from "@tanstack/react-query";
import { archiveManagerVacancy, ManagerVacancy, managerVacancyKeys } from "@entities/vacancy";

export const useArchiveManagerVacancy = () => {
    const queryClient = useQueryClient();
  
    return useMutation({
      mutationFn: archiveManagerVacancy,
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
          managerVacancyKeys.list('active'),
          (old) => old?.filter((vacancy) => vacancy.id !== vacancyId) ?? []
        );
  
        const archivedVacancy = previousActive?.find((vacancy) => vacancy.id === vacancyId);
        if (archivedVacancy) {
          queryClient.setQueryData<ManagerVacancy[]>(
            managerVacancyKeys.list('archived'),
            (old) => [{ ...archivedVacancy, status: 'archived' }, ...(old ?? [])]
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