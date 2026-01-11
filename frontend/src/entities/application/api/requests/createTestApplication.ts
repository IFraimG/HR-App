
import { BackendApplicationResponse } from "@entities/application";
import { apiClient } from "@shared/config/api";


export const createTestApplication = async (
    resumeId?: number,
    coverLetter?: string,
    testId?: number,
    vacancyId: number,
  ): Promise<BackendApplicationResponse> => {
    const { data } = await apiClient.post<BackendApplicationResponse>('/applications', {
      resume_id: resumeId,
      cover_letter: coverLetter,
      test_id: testId,
      vacancy_id: vacancyId
    }, {
      timeout: 3000,
    });
    return data;
}