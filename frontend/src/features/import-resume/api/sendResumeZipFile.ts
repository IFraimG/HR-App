import { BackendImportResumeZipResponse } from "@shared/api/import-resume";
import { apiClient } from "@shared/config/api";

export const sendResumeZipFile = async (vacancy_id: string | null, fileZip: File): Promise<BackendImportResumeZipResponse> => {
  const formData = new FormData()
  formData.append("zip_file", fileZip)

  const { data } = await apiClient.post<BackendImportResumeZipResponse>(`/resumes/zip-upload&vacancy_id=${vacancy_id}`, formData, 
    {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }
  );
  return data
}