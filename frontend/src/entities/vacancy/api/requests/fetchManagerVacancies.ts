import { 
  mapStatusToBackend, 
  transformManagerVacancy, 
  ManagerVacancy, 
  ManagerVacancyStatus  } from '@entities/vacancy';
import { BackendVacancyResponse } from '@shared/api';
import { apiClient } from '@shared/config/api';


// Получение вакансий менеджера с фильтрацией по статусу
export const fetchManagerVacancies = async (status: ManagerVacancyStatus): Promise<ManagerVacancy[]> => {
    const backendStatus = mapStatusToBackend(status);
    const { data } = await apiClient.get<BackendVacancyResponse[]>('/vacancies', {
      params: {
        status: backendStatus,
      },
    });
    return data.map(transformManagerVacancy);
}