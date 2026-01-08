import { apiClient } from "@shared/config/api";

export const archiveCandidate = async (_: string, applicationId: string): Promise<any> => {
    const response = await apiClient.put(`/applications/${applicationId}`, {
      archived: true,
    });
    return response.data;
}