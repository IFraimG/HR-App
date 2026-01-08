import { useMutation, useQueryClient } from "@tanstack/react-query";
import { managerVacancyKeys } from "./useManagerVacancies";


// Stub implementations until real API is available
const closeManagerVacancy = async (vacancyId: string): Promise<any> => {
    throw new Error(`closeManagerVacancy not implemented ${vacancyId}`);
}

export const useCloseManagerVacancy = () => {
    const queryClient = useQueryClient();
  
    return useMutation({
      mutationFn: closeManagerVacancy,
      onSuccess: (closedVacancy) => {
        if (closedVacancy) {
          queryClient.invalidateQueries({ queryKey: managerVacancyKeys.list('active') });
          queryClient.invalidateQueries({ queryKey: managerVacancyKeys.list('archived') });
          queryClient.invalidateQueries({
            queryKey: managerVacancyKeys.detail(closedVacancy.id),
          });
        }
      },
    });
}  