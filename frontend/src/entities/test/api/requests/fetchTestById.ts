import { transformTestQuestions } from "@entities/test";
import { BackendTestResponse } from "@shared/api";
import { apiClient } from "@shared/config/api";
import { Question } from "@shared/lib";


// Fetch test by test_id
export const fetchTestById = async (testId: number): Promise<Question[]> => {
    const { data } = await apiClient.get<BackendTestResponse>(`/tests/${testId}`);
    return transformTestQuestions(data.questions);
  };  