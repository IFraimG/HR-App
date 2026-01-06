import { useMutation, useQueryClient } from "@tanstack/react-query";
import { resumeKeys, createResume } from "@entities/resume";


export const useCreateResume = () => {
    const queryClient = useQueryClient();
  
    return useMutation({
      mutationFn: createResume,
      onSuccess: () => {
        // Invalidate and refetch resumes list
        queryClient.invalidateQueries({ queryKey: resumeKeys.list() });
      },
    });
  }