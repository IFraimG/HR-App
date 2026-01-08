import { apiClient } from "@shared/config/api";

export const rejectCandidate = async (_: string, applicationId: string): Promise<any> => {
  const response = await apiClient.put(`/applications/${applicationId}`, {
    status: 'rejected',
  });
  return response.data;
}