import {
  useProfileSettings,
  useNotificationSettings,
} from '@features/settings';
import { NotificationsSection } from './ui/NotificationsSection';
import { CandidateSettingsInfoSection } from './ui/CandidateSettingsInfoSection';
import { CandidateSettingsLoader } from './ui/CandidateSettingsLoader';

export const CandidateSettingsPage = () => {

  // Profile settings
  const { data: profileData, isLoading: isLoadingProfile } = useProfileSettings();

  // Notification settings
  const { data: notificationData, isLoading: isLoadingNotifications } = useNotificationSettings();

 
  if (isLoadingProfile || isLoadingNotifications) {
    <CandidateSettingsLoader />
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Настройки</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Profile Form (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile & Basic Info Section */}
          <CandidateSettingsInfoSection profileData={ profileData } />

          {/* Notifications Section */}
          <NotificationsSection notificationData={ notificationData } />
        </div>

        {/* Right Column - Empty for now (1/3 width) */}
        <div className="lg:col-span-1" />
      </div>
    </div>
  );
};
