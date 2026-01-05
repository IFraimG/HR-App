import { useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  updateNotificationSettings, 
  settingsKeys, 
  NotificationSettings, 
  UpdateNotificationSettingsPayload 
} from "@entities/settings"

export const useUpdateNotificationSettings = () => {
    const queryClient = useQueryClient();
  
    return useMutation<NotificationSettings, Error, UpdateNotificationSettingsPayload>({
      mutationFn: updateNotificationSettings,
      onSuccess: (data) => {
        queryClient.setQueryData(settingsKeys.notifications(), data);
      },
    });
}