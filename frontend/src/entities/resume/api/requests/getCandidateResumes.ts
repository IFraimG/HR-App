import { Resume, transformResume } from "@entities/resume";
import { BackendResumeResponse } from "@shared/api";
import { apiClient } from "@shared/config/api";


export const getCandidateResumes = async (): Promise<Resume[]> => {
    const { data } = await apiClient.get<BackendResumeResponse[]>('/resumes/me');
    // Преобразуем каждое резюме из формата бэкенда в формат фронтенда
    return data.map(transformResume);
}