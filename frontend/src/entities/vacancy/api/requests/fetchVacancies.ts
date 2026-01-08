import { transformVacancy } from "@entities/vacancy"
import { BackendVacancyResponse } from "@shared/api";
import { apiClient } from "@shared/config/api"
import { Vacancy } from "@shared/lib";

// Получение всех вакансий
export const fetchVacancies = async (): Promise<Vacancy[]> => {
    const { data } = await apiClient.get<BackendVacancyResponse[]>('/vacancies')
    return data.map(transformVacancy);
};