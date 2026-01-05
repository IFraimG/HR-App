import { Resume, resumeKeys, getMyResume } from "@entities/resume";
import { useQuery } from "@tanstack/react-query";


export const useMyResume = (id?: string) => {
    return useQuery<Resume>({
      queryKey: resumeKeys.myResume(id),
      queryFn: () => getMyResume(id),
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };