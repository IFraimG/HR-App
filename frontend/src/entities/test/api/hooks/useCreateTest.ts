import { useMutation, useQueryClient } from "@tanstack/react-query";
import { VacancyTestQuestion } from "@entities/vacancy";
import { testKeys, createTest } from "@entities/test";


// Hook to create test for a vacancy
export const useCreateTest = () => {
    const queryClient = useQueryClient();
  
    return useMutation<
      Awaited<ReturnType<typeof createTest>>,
      Error,
      { vacancyId: number; questions: VacancyTestQuestion[]; title?: string }
    >({
      mutationFn: ({ vacancyId, questions, title }) => createTest(vacancyId, questions, title),
      onSuccess: (data) => {
        console.log("result", data)
        // Invalidate test queries for this vacancy
        if (data.vacancy_id) {
          queryClient.invalidateQueries({ queryKey: testKeys.byVacancy(String(data.vacancy_id)) });
        }
      },
    });
}