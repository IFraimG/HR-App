import { Resume, resumeKeys, getResumeById } from "@entities/resume";
import { useQuery } from "@tanstack/react-query";


export const useResume = (id: string) => {
    return useQuery<Resume>({
      queryKey: resumeKeys.detail(id),
      queryFn: () => getResumeById(id),
      enabled: !!id,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };