import { Resume, BackendResumeResponse, transformResume } from "@entities/resume";
import { apiClient } from "@shared/config/api";


export const createResume = async (): Promise<Resume> => {
    const { data } = await apiClient.post<BackendResumeResponse>('/resumes', {});
    return transformResume(data);
}