import { transformQuestionToBackend } from "@entities/test";
import { VacancyTestQuestion } from "@entities/vacancy";
import { BackendTestResponse, TestCreatePayload } from "@shared/api";
import { apiClient } from "@shared/config/api";

// Create test for a vacancy
export const createTest = async (
    vacancyId: number,
    questions: VacancyTestQuestion[],
    title?: string
  ): Promise<BackendTestResponse> => {
    // Transform questions to backend format
    const backendQuestions = questions.map(transformQuestionToBackend);
  
    // Prepare payload
    const payload: TestCreatePayload = {
      vacancy_id: vacancyId,
      title: title || 'Тест для вакансии',
      questions: backendQuestions,
      is_active: true,
    };
  
    // API call
    const { data } = await apiClient.post<BackendTestResponse>('/tests', payload);
    console.log(data)
    return data;
}  