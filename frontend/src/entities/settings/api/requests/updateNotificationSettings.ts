import { 
  BackendUserResponse, 
  BackendUserUpdate, 
  NotificationSettings, 
  UpdateNotificationSettingsPayload 
} from "@entities/settings"
import { apiClient } from "@shared/config/api";


export const updateNotificationSettings = async (
    payload: UpdateNotificationSettingsPayload
  ): Promise<NotificationSettings> => {
    const backendPayload: BackendUserUpdate = {
      notifications_enabled: payload.emailNotificationsEnabled,
    };
    const { data } = await apiClient.put<BackendUserResponse>('/users/me', backendPayload);
    return {
      emailNotificationsEnabled: data.notifications_enabled ?? true,
    };
  }