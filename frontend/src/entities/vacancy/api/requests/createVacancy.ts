import { CreateVacancyPayload, BackendVacancyResponse, transformCreatePayload } from "@entities/vacancy"
import { apiClient } from "@shared/config/api";

// Создание вакансии
export const createVacancy = async (payload: CreateVacancyPayload): Promise<BackendVacancyResponse> => {
    const backendPayload = transformCreatePayload(payload);
    
    // try {
      const { data } = await apiClient.post<BackendVacancyResponse>('/vacancies', backendPayload);
      return data;
    // } catch (error: any) {
    //   throw error;
    // }
}