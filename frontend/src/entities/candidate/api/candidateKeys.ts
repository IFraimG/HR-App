import { CandidateFilters } from "@entities/candidate";

export const candidateKeys = {
    all: ['candidates'] as const,
    lists: () => [...candidateKeys.all, 'list'] as const,
    list: (filters: CandidateFilters) => [...candidateKeys.lists(), filters] as const,
}  