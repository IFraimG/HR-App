import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchCandidates } from "../requests";
import { 
    CandidateFilters,
    candidateKeys,
    CandidateListResponse 
} from "@entities/candidate";


export const useCandidates = (filters: CandidateFilters) => {
    return useQuery<CandidateListResponse>({
      queryKey: candidateKeys.list(filters),
      queryFn: () => fetchCandidates(filters),
      placeholderData: keepPreviousData,
    });
}