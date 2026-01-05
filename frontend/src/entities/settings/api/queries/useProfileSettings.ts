import { ProfileSettings, settingsKeys, getProfileSettings } from "@entities/settings"
import { useQuery } from "@tanstack/react-query";

export const useProfileSettings = () => {
    return useQuery<ProfileSettings>({
      queryKey: settingsKeys.profile(),
      queryFn: getProfileSettings,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
}