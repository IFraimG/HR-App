import { useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  resumeKeys, 
  Resume,
  updateMyResume 
} from '@entities/resume'


export const useUpdateMyResume = (resumeId?: string) => {
    const queryClient = useQueryClient();
  
    return useMutation({
      mutationFn: (data: Partial<Resume>) => updateMyResume(data, resumeId),
      onSuccess: (data) => {
        // Invalidate and refetch related queries
        queryClient.invalidateQueries({ queryKey: resumeKeys.detail(data.id) });
        queryClient.invalidateQueries({ queryKey: resumeKeys.myResume(resumeId) });
        queryClient.invalidateQueries({ queryKey: resumeKeys.list() });
      },
    });
}
