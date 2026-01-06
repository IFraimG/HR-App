import { resumeKeys } from "@entities/resume";
import { ProfileSettings, UpdateProfileSettingsPayload, updateProfileSettings, settingsKeys } from "@features/settings";
import { useMutation, useQueryClient } from "@tanstack/react-query";


export const useUpdateProfileSettings = () => {
    const queryClient = useQueryClient();
  
    return useMutation<ProfileSettings, Error, UpdateProfileSettingsPayload>({
      mutationFn: updateProfileSettings,
      onSuccess: (data) => {
        queryClient.setQueryData(settingsKeys.profile(), data);
        // Invalidate profile mini to update avatar on resumes page
        queryClient.invalidateQueries({ queryKey: resumeKeys.profileMini() });
      },
    });
}  