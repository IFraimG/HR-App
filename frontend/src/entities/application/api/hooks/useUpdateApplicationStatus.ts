import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateApplicationStatus } from "../requests";
import { ApplicationStatus, applicationKeys } from "@entities/application";


export const useUpdateApplicationStatus = () => {
    const queryClient = useQueryClient();
  
    return useMutation({
      mutationFn: ({ applicationId, status }: { applicationId: string; status: ApplicationStatus }) =>
        updateApplicationStatus(applicationId, status),
      onSuccess: () => {
        // Invalidate and refetch applications list
        queryClient.invalidateQueries({ queryKey: applicationKeys.list() });
      },
    });
}  