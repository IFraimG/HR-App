import { transformVacancy } from "@entities/vacancy"
import { BackendVacancyResponse } from "@shared/api";
import { apiClient } from "@shared/config/api";
import { Vacancy } from "@shared/lib";


// Получение деталей вакансии по ID
export const fetchVacancyDetails = async (id: string): Promise<Vacancy> => {
    const { data } = await apiClient.get<BackendVacancyResponse>(`/vacancies/${id}`);
    return transformVacancy(data);
  };
  