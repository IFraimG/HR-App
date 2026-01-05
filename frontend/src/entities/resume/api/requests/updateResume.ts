import { Resume, transformResume, transformResumeForUpdate } from "@entities/resume";
import { BackendResumeResponse } from "@shared/api";
import { apiClient } from "@shared/config/api";


export const updateResume = async (id: string, resumeData: Partial<Resume>): Promise<Resume> => {
    // Всегда используем PUT /resumes/me для обновления резюме текущего пользователя
    const payload = transformResumeForUpdate(resumeData);
    const { data } = await apiClient.put<BackendResumeResponse>('/resumes/me', payload);
    return transformResume(data);
}