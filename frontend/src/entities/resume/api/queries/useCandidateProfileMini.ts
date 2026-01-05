import { resumeKeys,
  CandidateProfileMini, 
  getCandidateMiniProfile
} from "@entities/resume";
import { useQuery } from "@tanstack/react-query";



export const useCandidateProfileMini = () => {
    return useQuery<CandidateProfileMini>({
      queryKey: resumeKeys.profileMini(),
      queryFn: getCandidateMiniProfile,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };
  