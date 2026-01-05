import { ProfileSettings, transformUserToProfileSettings } from "@entities/settings"
import { BackendUserResponse } from "@shared/api"
import { apiClient } from "@shared/config/api";


export const getProfileSettings = async (): Promise<ProfileSettings> => {
    const { data } = await apiClient.get<BackendUserResponse>('/users/me');
    return transformUserToProfileSettings(data);
  };
  