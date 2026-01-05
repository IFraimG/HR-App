import { ManagerProfileSettings } from "@entities/settings";
import { apiClient } from "@shared/config/api";


export const getManagerProfileSettings = async (): Promise<ManagerProfileSettings> => {
    const { data } = await apiClient.get<ManagerProfileSettings>('/manager/settings/profile');
    return data;
}