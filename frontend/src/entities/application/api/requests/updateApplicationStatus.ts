import { Application, ApplicationStatus, BackendApplicationResponse, mapStatusToBackend, transformApplication } from "@entities/application";
import { apiClient } from "@shared/config/api";



export const updateApplicationStatus = async (
    applicationId: string,
    status: ApplicationStatus
  ): Promise<Application> => {
    const backendStatus = mapStatusToBackend(status);
    const { data } = await apiClient.put<BackendApplicationResponse>(
      `/applications/${applicationId}`,
      { status: backendStatus }
    );
    
    return transformApplication(data);
}  