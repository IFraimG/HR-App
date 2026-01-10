
import { BackendAppliedApplicationResponse } from "@entities/application";
import { apiClient } from "@shared/config/api";


export const appliedApplication = async (
    vacancyId: number,
    phone: string,
    email: string
  ): Promise<BackendAppliedApplicationResponse> => {
    console.log(vacancyId)
    const { data } = await apiClient.post<BackendAppliedApplicationResponse>('/applications/already-applied/', {
      vacancy_id: vacancyId,
      phone: phone,
      email: email,
    });
    return data;
}