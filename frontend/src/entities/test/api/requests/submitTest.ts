import { TestAttempt, TestSubmissionPayload } from "@entities/test";
import { apiClient } from "@shared/config/api";


// Submit test answers
export const submitTest = async (
    applicationId: number,
    payload: TestSubmissionPayload
  ): Promise<TestAttempt> => {
    console.log("payload:", payload)
    const { data } = await apiClient.post<TestAttempt>(
      // `/tests/${testId}/submit`,
      `/applications/${applicationId}/submit-test`,
      {
        test_id: payload.testId,
        answers: payload.answers.map((answer) => {
          console.log(answer)
          return ({
            question_id: answer.answer.questionId,
            answer: answer.answer.value,
          })
        })
      },
      { timeout: 3000 },
    );
    return data;
}