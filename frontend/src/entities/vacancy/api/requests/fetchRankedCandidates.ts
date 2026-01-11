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
      console.log(response)
      console.log(response)
      if (!response || !response.data) {
        return [];
      }
      if (!Array.isArray(response.data)) {
        return [];
      }
      return response.data.map(transformApplicationToRankedCandidate);
    } catch (error: any) {
      // If it's a 404 or empty result, return empty array instead of throwing
      if (error.response?.status === 404) {
        return [];
      }
      throw error;
    }
}