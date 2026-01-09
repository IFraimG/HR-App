
// Fetch test questions for a vacancy

import { transformTestQuestions } from "@entities/test";
import { BackendTestResponse } from "@shared/api";
import { apiClient } from "@shared/config/api";
import { Question } from "@shared/lib";

// Note: This function first fetches the vacancy to get test_id, then fetches the test
export const fetchTestByVacancyId = async (vacancyId: string): Promise<Question[]> => {
    // First, get the vacancy to find test_id
    const { data: vacancy } = await apiClient.get<{ test_id?: number }>(`/vacancies/${vacancyId}`);
    
    if (!vacancy?.test_id) {
      return [];
    }
    
    // Then fetch the test by test_id
    const { data: test } = await apiClient.get<BackendTestResponse>(`/tests/${vacancy.test_id}`);

    return transformTestQuestions(test.questions);
  }  