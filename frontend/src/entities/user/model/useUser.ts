import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@shared/config/api';
import type { User } from '../types';

export const userKeys = {
  all: ['users'] as const,
  detail: (id: string) => [...userKeys.all, id] as const,
};

export const useUser = (id: string) => {
  return useQuery<User>({
    queryKey: userKeys.detail(id),
    queryFn: async () => {
      const { data } = await apiClient.get<User>(`/users/${id}`);
      return data;
    },
    enabled: !!id,
  });
};

