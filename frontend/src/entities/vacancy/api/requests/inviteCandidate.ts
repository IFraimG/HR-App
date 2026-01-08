import { apiClient } from "@shared/config/api";


export const inviteCandidate = async (_: string, applicationId: string): Promise<any> => {
    const response = await apiClient.put(`/applications/${applicationId}`, {
      status: 'interview',
    });
    return response.data;
}
  