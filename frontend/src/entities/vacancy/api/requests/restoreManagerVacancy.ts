import { apiClient } from "@shared/config/api";
import { BackendVacancyUpdate, BackendVacancyResponse } from "@entities/vacancy"


// Восстановление вакансии из архива (изменение статуса на "Активно")
export const restoreManagerVacancy = async (vacancyId: string): Promise<BackendVacancyResponse> => {
    const updatePayload: BackendVacancyUpdate = {
      status: 'Активно',
    };
    
    try {
      const { data } = await apiClient.put<BackendVacancyResponse>(`/vacancies/${vacancyId}`, updatePayload);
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