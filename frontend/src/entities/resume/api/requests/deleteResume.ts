import { apiClient } from "@shared/config/api";


export const deleteResume = async (id: string): Promise<void> => {
    // Бэкенд не имеет эндпоинта для удаления резюме, но на случай если появится
    await apiClient.delete(`/resumes/${id}`);
  }  