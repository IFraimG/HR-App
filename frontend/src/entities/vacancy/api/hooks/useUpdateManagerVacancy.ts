import { CreateVacancyPayload, managerVacancyKeys, updateManagerVacancy } from "@entities/vacancy";
import { useMutation, useQueryClient } from "@tanstack/react-query";


export const useUpdateManagerVacancy = () => {
    const queryClient = useQueryClient();
  
    return useMutation({
      mutationFn: ({
        vacancyId,
        payload,
      }: {
        vacancyId: string;
        payload: CreateVacancyPayload;
      }) => updateManagerVacancy(vacancyId, payload),
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({
          queryKey: managerVacancyKeys.detail(variables.vacancyId),
        });
      },
      onSettled: () => {
        queryClient.invalidateQueries({ queryKey: managerVacancyKeys.list('active') });
        queryClient.invalidateQueries({ queryKey: managerVacancyKeys.list('archived') });
      },
    });
}