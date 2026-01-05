import { ManagerProfileSettings, UpdateManagerProfileSettingsPayload } from "@entities/settings"
import { apiClient } from "@shared/config/api";


export const updateManagerProfileSettings = async (
    payload: UpdateManagerProfileSettingsPayload
  ): Promise<ManagerProfileSettings> => {
    const { data } = await apiClient.put<ManagerProfileSettings>('/manager/settings/profile', payload);
    return data;
}
  
  