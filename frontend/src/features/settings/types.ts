export interface ProfileSettings {
  fullName: string;
  country?: string;
  city?: string;
  email: string;
  phone?: string;
  telegram?: string;
  github?: string;
  whatsapp?: string;
  avatarUrl?: string;
}

export interface UpdateProfileSettingsPayload {
  fullName: string;
  country?: string;
  city?: string;
  email: string;
  phone?: string;
  telegram?: string;
  github?: string;
  whatsapp?: string;
  avatarUrl?: string;
}

export interface NotificationSettings {
  emailNotificationsEnabled: boolean;
}

export interface UpdateNotificationSettingsPayload {
  emailNotificationsEnabled: boolean;
}

export interface ManagerProfileSettings {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
}

export interface UpdateManagerProfileSettingsPayload {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
}

