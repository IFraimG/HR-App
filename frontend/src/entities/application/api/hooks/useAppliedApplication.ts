import { useMutation, useQueryClient } from "@tanstack/react-query";
import { applicationKeys } from "@entities/application";
import { appliedApplication } from "../requests/appliedApplication";


export const useAppliedApplication = () => {
    const queryClient = useQueryClient();
  
    return useMutation({
      mutationFn: ({ testId, phone, email }: { testId: number; phone: string, email: string }) =>
        appliedApplication(testId, phone, email),
      onSuccess: () => {
        // Invalidate and refetch applications list
        queryClient.invalidateQueries({ queryKey: applicationKeys.list() });
      },
    });
}  