import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getApplications, updateApplicationStatus } from '../api/applicationApi';
import type { Application, ApplicationStatus } from '../types';

export const applicationKeys = {
  all: ['applications'] as const,
  list: () => [...applicationKeys.all, 'list'] as const,
};

export const useApplications = () => {
  return useQuery<Application[]>({
    queryKey: applicationKeys.list(),
    queryFn: getApplications,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useUpdateApplicationStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ applicationId, status }: { applicationId: string; status: ApplicationStatus }) =>
      updateApplicationStatus(applicationId, status),
    onSuccess: () => {
      // Invalidate and refetch applications list
      queryClient.invalidateQueries({ queryKey: applicationKeys.list() });
    },
  });
};

