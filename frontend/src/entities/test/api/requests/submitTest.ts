import { TestAttempt, TestSubmissionPayload } from "@entities/test";
import { apiClient } from "@shared/config/api";


// Submit test answers
export const submitTest = async (
    testId: number,
    payload: TestSubmissionPayload
  ): Promise<TestAttempt> => {
    const { data } = await apiClient.post<TestAttempt>(
      `/tests/${testId}/submit`,
      {
        test_id: testId,
        answers: payload.answers.map((answer) => ({
          question_id: answer.questionId,
          answer: answer.value,
        })),
      }
    );
    return data;
}