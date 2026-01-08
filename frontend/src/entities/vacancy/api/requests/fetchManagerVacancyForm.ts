import { CreateVacancyPayload, transformVacancyToFormPayload } from "@entities/vacancy"
import { BackendVacancyResponse } from "@shared/api";
import { apiClient } from "@shared/config/api";


// Получение формы вакансии для редактирования
export const fetchManagerVacancyForm = async (vacancyId: string): Promise<CreateVacancyPayload> => {
    try {
      const { data } = await apiClient.get<BackendVacancyResponse>(`/vacancies/${vacancyId}`);
      const formData = transformVacancyToFormPayload(data);
      return formData;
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