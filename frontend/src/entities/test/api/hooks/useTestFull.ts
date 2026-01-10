
import { useQuery } from "@tanstack/react-query";
import { testKeys } from "@entities/test";
import { fetchTestFull } from "../requests/fetchTestFull";
import { BackendTestResponse } from "@shared/api";

// Hook to fetch test questions by test_id
export const useTestFull = (testId?: number) => {
    return useQuery<BackendTestResponse>({
      queryKey: testKeys.byId(testId!),
      queryFn: () => fetchTestFull(testId!),
      enabled: !!testId && testId > 0,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
}