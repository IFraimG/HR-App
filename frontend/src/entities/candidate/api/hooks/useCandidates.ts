import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchCandidates } from "../requests";
import { 
    CandidateFilters,
    CandidateListResponse 
} from "@entities/candidate";


export const candidateKeys = {
  all: ['candidates'] as const,
  lists: () => [...candidateKeys.all, 'list'] as const,
  list: (filters: CandidateFilters) => [...candidateKeys.lists(), filters] as const,
}

export const useCandidates = (filters: CandidateFilters) => {
    return useQuery<CandidateListResponse>({
      queryKey: candidateKeys.list(filters),
      queryFn: () => fetchCandidates(filters),
      placeholderData: keepPreviousData,
    });
}