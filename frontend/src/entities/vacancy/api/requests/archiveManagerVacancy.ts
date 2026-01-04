import { BackendVacancyUpdate, BackendVacancyResponse } from "@entities/vacancy"
import { apiClient } from "@shared/config/api";


// Архивирование вакансии (изменение статуса на "В архиве")
export const archiveManagerVacancy = async (vacancyId: string): Promise<BackendVacancyResponse> => {
    const updatePayload: BackendVacancyUpdate = {
      status: 'В архиве',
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
}