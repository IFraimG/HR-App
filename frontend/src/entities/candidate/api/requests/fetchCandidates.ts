import { CandidateFilters, CandidateListResponse } from "@entities/candidate/model/schemas";
import { apiClient } from "@shared/config/api";

export const fetchCandidates = async (
    filters: CandidateFilters
  ): Promise<CandidateListResponse> => {
    try {
      // Build query parameters
      const params = new URLSearchParams();
      
      if (filters.search) {
        params.append('search', filters.search);
      }
      if (filters.city) {
        params.append('city', filters.city);
      }
      if (filters.workFormat) {
        params.append('work_format', filters.workFormat);
      }
      if (filters.workSchedule) {
        params.append('work_schedule', filters.workSchedule);
      }
      if (filters.experienceLevel) {
        params.append('experience_level', filters.experienceLevel);
      }
      if (filters.skills.length > 0) {
        filters.skills.forEach((skill) => {
          params.append('skills', skill);
        });
      }
      params.append('page', filters.page.toString());
      params.append('page_size', filters.pageSize.toString());
  
      const { data } = await apiClient.get<CandidateListResponse>(
        `/candidates?${params.toString()}`
      );
      
      return data;
    } catch (error: any) {
      // If endpoint doesn't exist or returns an error, return empty data
      if (error.response?.status === 404 || error.response?.status === 501) {
        return {
          items: [],
          total: 0,
          page: filters.page,
          pageSize: filters.pageSize,
        };
      }
      // Re-throw other errors
      throw error;
    }
}  