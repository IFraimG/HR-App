import { NotificationSettings, settingsKeys, getNotificationSettings } from "@features/settings";
import { useQuery } from "@tanstack/react-query";

export const useNotificationSettings = () => {
    return useQuery<NotificationSettings>({
      queryKey: settingsKeys.notifications(),
      queryFn: getNotificationSettings,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
}