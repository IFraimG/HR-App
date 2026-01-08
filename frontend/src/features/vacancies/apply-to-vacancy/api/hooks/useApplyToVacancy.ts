import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@shared/config/api';
import { vacancyKeys } from '@entities/vacancy';

interface ApplyToVacancyData {
  vacancyId: string;
  resumeId: string;
}

export const useApplyToVacancy = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: ApplyToVacancyData) => {
      const { data: response } = await apiClient.post('/applications', data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vacancyKeys.all });
    },
  });
};

