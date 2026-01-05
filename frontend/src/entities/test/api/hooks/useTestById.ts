import { Question } from "@entities/test/model/schemas";
import { useQuery } from "@tanstack/react-query";
import { testKeys, fetchTestById } from "@entities/test";

// Hook to fetch test questions by test_id
export const useTestById = (testId?: number) => {
    return useQuery<Question[]>({
      queryKey: testKeys.byId(testId!),
      queryFn: () => fetchTestById(testId!),
      enabled: !!testId && testId > 0,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
}