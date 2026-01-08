import { Resume, transformResume } from "@entities/resume";
import { BackendResumeResponse } from "@shared/api";
import { apiClient } from "@shared/config/api";



export const getMyResume = async (id?: string): Promise<Resume> => {
    // Получаем список резюме через /resumes/me
    const { data } = await apiClient.get<BackendResumeResponse[]>('/resumes/me');
    const resumes = data.map(transformResume)
    
    if (id) {
      // Ищем резюме по ID
      const resume = resumes.find((r) => r.id === id);
      if (!resume) {
        throw new Error('Resume not found');
      }
      return resume;
    }
    
    // Если ID не указан, возвращаем первое резюме
    if (resumes.length === 0) {
      throw new Error('No resumes found');
    }
    return resumes[0]!;
  };
  