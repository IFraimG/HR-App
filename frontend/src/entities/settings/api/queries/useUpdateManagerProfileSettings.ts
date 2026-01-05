import { 
  ManagerProfileSettings, 
  UpdateManagerProfileSettingsPayload, 
  settingsKeys,
  updateManagerProfileSettings
} from "@entities/settings";
import { useMutation, useQueryClient } from "@tanstack/react-query"


export const useUpdateManagerProfileSettings = () => {
    const queryClient = useQueryClient();
  
    return useMutation<ManagerProfileSettings, Error, UpdateManagerProfileSettingsPayload>({
      mutationFn: updateManagerProfileSettings,
      onSuccess: (data) => {
        queryClient.setQueryData(settingsKeys.managerProfile(), data);
      },
    });
}  