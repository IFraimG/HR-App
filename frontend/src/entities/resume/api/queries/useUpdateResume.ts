import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Resume, resumeKeys, updateResume } from "@entities/resume";


export const useUpdateResume = () => {
    const queryClient = useQueryClient();
  
    return useMutation({
      mutationFn: ({ id, data }: { id: string; data: Partial<Resume> }) =>
        updateResume(id, data),
      onSuccess: (data) => {
        // Invalidate and refetch related queries
        queryClient.invalidateQueries({ queryKey: resumeKeys.detail(data.id) });
        queryClient.invalidateQueries({ queryKey: resumeKeys.list() });
      },
    });
  }