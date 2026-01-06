import { Application, BackendApplicationResponse, transformApplication } from "@entities/application";
import { apiClient } from "@shared/config/api";



export const getApplications = async (): Promise<Application[]> => {
    const { data } = await apiClient.get<BackendApplicationResponse[]>('/applications/me');
    
    // Transform all applications
    const transformedApplications = await Promise.all(
      data.map(transformApplication)
    );
    
    return transformedApplications;
}