import { transformVacancy, BackendVacancyResponse, Vacancy } from "@entities/vacancy"
import { apiClient } from "@shared/config/api";


// Получение деталей вакансии по ID
export const fetchVacancyDetails = async (id: string): Promise<Vacancy> => {
    const { data } = await apiClient.get<BackendVacancyResponse>(`/vacancies/${id}`);
    return transformVacancy(data);
  };
  