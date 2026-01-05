import { ManagerProfileSettings, getManagerProfileSettings, settingsKeys } from "@features/settings";
import { useQuery } from "@tanstack/react-query";


export const useManagerProfileSettings = () => {
    return useQuery<ManagerProfileSettings>({
      queryKey: settingsKeys.managerProfile(),
      queryFn: getManagerProfileSettings,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
}