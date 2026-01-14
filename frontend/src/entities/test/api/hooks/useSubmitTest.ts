import { useMutation, useQueryClient } from "@tanstack/react-query";
import { testKeys, submitTest, TestAttempt, TestSubmissionPayload } from "@entities/test";

// Hook to submit test answers
export const useSubmitTest = () => {
    const queryClient = useQueryClient();
  
    return useMutation<TestAttempt, Error, TestSubmissionPayload>({
      mutationFn: (payload) => submitTest(payload.applicationId, payload),
      onSuccess: (_, variables) => {
        // Invalidate test queries for this vacancy
        queryClient.invalidateQueries({ queryKey: testKeys.byVacancy(variables.vacancyId) });
        queryClient.invalidateQueries({ queryKey: testKeys.attempts(variables.vacancyId) });
      },
    });
}