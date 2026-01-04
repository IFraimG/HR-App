import { BackendVacancyResponse, Vacancy, transformVacancy } from "@entities/vacancy"
import { apiClient } from "@shared/config/api"

// Получение всех вакансий
export const fetchVacancies = async (): Promise<Vacancy[]> => {
    const { data } = await apiClient.get<BackendVacancyResponse[]>('/vacancies')
    return data.map(transformVacancy);
};