import { BackendTestResponse } from "@shared/api";
import { apiClient } from "@shared/config/api";


// Fetch test by test_id
export const fetchTestFull = async (test_id: number): Promise<BackendTestResponse> => {
    const { data } = await apiClient.get<BackendTestResponse>(`/tests/${test_id}`);
    return data
  };  