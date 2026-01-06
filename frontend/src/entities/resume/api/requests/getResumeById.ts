import { Resume, transformResume } from "@entities/resume";
import { BackendResumeResponse } from "@shared/api";
import { apiClient } from "@shared/config/api";


export const getResumeById = async (id: string): Promise<Resume> => {
    const { data } = await apiClient.get<BackendResumeResponse>(`/resumes/${id}`);
    return transformResume(data);
  }  