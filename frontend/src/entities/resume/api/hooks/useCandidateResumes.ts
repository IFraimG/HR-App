import { 
  resumeKeys, 
  Resume, 
  getCandidateResumes 
} from "@entities/resume";
import { useQuery } from "@tanstack/react-query";


export const useCandidateResumes = () => {
    return useQuery<Resume[]>({
      queryKey: resumeKeys.list(),
      queryFn: getCandidateResumes,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };