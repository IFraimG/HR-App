import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { fetchCandidates } from '../api/candidatesApi';
import type { CandidateFilters, CandidateListResponse } from '../types';

export const candidateKeys = {
  all: ['candidates'] as const,
  lists: () => [...candidateKeys.all, 'list'] as const,
  list: (filters: CandidateFilters) => [...candidateKeys.lists(), filters] as const,
};

export const useCandidates = (filters: CandidateFilters) => {
  return useQuery<CandidateListResponse>({
    queryKey: candidateKeys.list(filters),
    queryFn: () => fetchCandidates(filters),
    placeholderData: keepPreviousData,
  });
};

