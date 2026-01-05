import { NotificationSettings } from "@features/settings"
import { BackendUserResponse } from "@shared/api"
import { apiClient } from "@shared/config/api";


export const getNotificationSettings = async (): Promise<NotificationSettings> => {
    const { data } = await apiClient.get<BackendUserResponse>('/users/me');
    return {
      emailNotificationsEnabled: data.notifications_enabled ?? true,
    };
}  