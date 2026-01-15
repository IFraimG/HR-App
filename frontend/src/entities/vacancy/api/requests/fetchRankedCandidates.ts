import { fetchTestFull, useTestFull } from "@entities/test";
import { RankedCandidate, transformApplicationToRankedCandidate } from "@entities/vacancy";
import { BackendApplicationResponse } from "@shared/api";
import { apiClient } from "@shared/config/api";


export const fetchRankedCandidates = async (vacancyId: string): Promise<RankedCandidate[]> => {
    if (!vacancyId || vacancyId.trim() === '') {
      throw new Error('Vacancy ID is required');
    }
    try {
      const response = await apiClient.get<BackendApplicationResponse[]>(
        `/applications/vacancy/${vacancyId}`
      );
      if (!response || !response.data) {
        return [];
      }
      if (!Array.isArray(response.data)) {
        return [];
      }

      // very very КОСТЫЛЬ!
      const arrData = []
      for (const item of response.data) {
        if (item.test_id != null) {
          const testData = await fetchTestFull(item?.test_id)
          arrData.push({...item, json_logs: {
            ...item.json_logs, 
            request_data: { 
              ...item.json_logs.request_data,
              test: { ...testData }
            } 
          } })
        }
      }

      return arrData.map(transformApplicationToRankedCandidate);
    } catch (error: any) {
      // If it's a 404 or empty result, return empty array instead of throwing
      if (error.response?.status === 404) {
        return [];
      }
      throw error;
    }
}