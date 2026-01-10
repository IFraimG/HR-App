import { CreateVacancyPayload, transformCreatePayload } from "@entities/vacancy"
import { BackendVacancyResponse } from "@shared/api";
import { apiClient } from "@shared/config/api";

// Создание вакансии
export const createVacancy = async (payload: CreateVacancyPayload): Promise<BackendVacancyResponse> => {
    const backendPayload = transformCreatePayload(payload);
    
    // try {
      const { data } = await apiClient.post<BackendVacancyResponse>('/vacancies', backendPayload);
      console.log(data)
      return data;
    // } catch (error: any) {
    //   throw error;
    // }
}