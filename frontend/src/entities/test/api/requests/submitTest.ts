import { TestAttempt, TestSubmissionPayload } from "@entities/test";
import { apiClient } from "@shared/config/api";


// Submit test answers
export const submitTest = async (
    testId: number,
    payload: TestSubmissionPayload
  ): Promise<TestAttempt> => {
    console.log("payload:", payload)
    const { data } = await apiClient.post<TestAttempt>(
      `/tests/${testId}/submit`,
      {
        test_id: testId,
        answers: payload.answers.map((answer) => {
          console.log(answer)
          return ({
            question_id: answer.answer.questionId,
            answer: answer.answer.value,
          })
        })
      }
    );
    return data;
}