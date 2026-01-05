import { Resume, transformResumeForUpdate, transformResume } from "@entities/resume";
import { BackendResumeResponse } from "@shared/api";
import { apiClient } from '@shared/config/api';


export const updateMyResume = async (resumeData: Partial<Resume>, resumeId?: string): Promise<Resume> => {
    // Используем PUT /resumes/me для обновления резюме текущего пользователя
    const payload = transformResumeForUpdate(resumeData);
    const { data } = await apiClient.put<BackendResumeResponse>('/resumes/me', payload);
    return transformResume(data);
}