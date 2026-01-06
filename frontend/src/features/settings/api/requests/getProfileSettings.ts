import { ProfileSettings, transformUserToProfileSettings, BackendUserResponse } from "@features/settings"
import { apiClient } from "@shared/config/api";


export const getProfileSettings = async (): Promise<ProfileSettings> => {
    const { data } = await apiClient.get<BackendUserResponse>('/users/me');
    return transformUserToProfileSettings(data);
  };
  