import { 
  ProfileSettings, 
  UpdateProfileSettingsPayload,
  transformProfileSettingsToUserUpdate,
  transformUserToProfileSettings
} from "@entities/settings"
import { BackendUserResponse } from "@shared/api"
import { apiClient } from "@shared/config/api";


export const updateProfileSettings = async (
    payload: UpdateProfileSettingsPayload
  ): Promise<ProfileSettings> => {
    const backendPayload = transformProfileSettingsToUserUpdate(payload);
    const { data } = await apiClient.put<BackendUserResponse>('/users/me', backendPayload);
    return transformUserToProfileSettings(data);
  };
  