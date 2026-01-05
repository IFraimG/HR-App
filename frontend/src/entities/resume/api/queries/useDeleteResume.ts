import { useMutation, useQueryClient } from "@tanstack/react-query";
import { resumeKeys, deleteResume } from "@entities/resume";

export const useDeleteResume = () => {
    const queryClient = useQueryClient();
  
    return useMutation({
      mutationFn: (id: string) => deleteResume(id),
      onSuccess: () => {
        // Invalidate and refetch resumes list
        queryClient.invalidateQueries({ queryKey: resumeKeys.list() });
      },
    });
  };
  
  