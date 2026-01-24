import { BackendImportResumeResponse } from "@shared/api/import-resume";
import { apiClient } from "@shared/config/api";

export const sendResumePdfFile = async (vacancy_id: string | null, filePDF: File): Promise<BackendImportResumeResponse> => {
  const formData = new FormData()
  formData.append("file", filePDF)

  const { data } = await apiClient.post<BackendImportResumeResponse>(`/resumes/file-upload?file_type=pdf&vacancy_id=${vacancy_id}`, formData, 
    {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }
  );
  return data
}