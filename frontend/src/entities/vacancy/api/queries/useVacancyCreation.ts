import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  CreateVacancyPayload,
  createVacancy,
  managerVacancyKeys
} from '@entities/vacancy'


export const vacancyCreationKeys = {
  all: ['vacancy-creation'] as const,
  managers: () => [...vacancyCreationKeys.all, 'managers'] as const,
  skills: () => [...vacancyCreationKeys.all, 'skills'] as const,
  languages: () => [...vacancyCreationKeys.all, 'languages'] as const,
};

export const useCreateVacancy = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateVacancyPayload) => createVacancy(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: managerVacancyKeys.list('active') });
      queryClient.invalidateQueries({ queryKey: managerVacancyKeys.list('archived') });
      queryClient.invalidateQueries({ queryKey: managerVacancyKeys.list('closed') });
    },
  });
};


