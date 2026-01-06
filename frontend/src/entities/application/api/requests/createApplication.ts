import { BackendApplicationResponse } from "@entities/application";
import { apiClient } from "@shared/config/api";


export const createApplication = async (
    vacancyId: number,
    coverLetter?: string,
    testId?: number
  ): Promise<BackendApplicationResponse> => {
    const { data } = await apiClient.post<BackendApplicationResponse>('/applications', {
      vacancy_id: vacancyId,
      cover_letter: coverLetter,
      test_id: testId,
    });
    return data;
}