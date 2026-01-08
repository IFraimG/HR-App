import { CreateVacancyPayload, transformUpdatePayload } from "@entities/vacancy"
import { BackendVacancyResponse } from "@shared/api";
import { apiClient } from "@shared/config/api";


// Обновление вакансии
export const updateManagerVacancy = async (
    vacancyId: string,
    payload: CreateVacancyPayload
  ): Promise<BackendVacancyResponse> => {
    const backendPayload = transformUpdatePayload(payload);
    
    try {
      const { data } = await apiClient.put<BackendVacancyResponse>(`/vacancies/${vacancyId}`, backendPayload);
      return data;
    } catch (error: any) {
      
      if (error.response?.status === 403) {
        const detail = error.response?.data?.detail || 'Недостаточно прав доступа к этой вакансии. Убедитесь, что вакансия принадлежит вашей компании.';
        throw new Error(detail);
      }
      if (error.response?.status === 404) {
        throw new Error('Вакансия не найдена.');
      }
      if (error.response?.status === 401) {
        throw new Error('Необходима авторизация. Пожалуйста, войдите в систему.');
      }
      
      throw error;
    }
  };