import { apiClient } from '@shared/config/api';
import type {
  ProfileSettings,
  UpdateProfileSettingsPayload,
  NotificationSettings,
  UpdateNotificationSettingsPayload,
  ManagerProfileSettings,
  UpdateManagerProfileSettingsPayload,
} from '../types';

// Типы для ответа бэкенда
interface BackendUserResponse {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  avatar_url: string | null;
  phone: string | null;
  country: 'Россия' | 'Казахстан' | 'Беларусь' | null;
  city: string | null;
  github: string | null;
  whatsapp: string | null;
  notifications_enabled: boolean | null;
  hh_link: string | null;
  company_id: number | null;
  last_login_at: string | null;
  created_at: string;
  updated_at: string | null;
  resume_id: number | null;
  settings: Record<string, any> | null;
}

interface BackendUserUpdate {
  first_name?: string;
  last_name?: string;
  phone?: string;
  avatar_url?: string;
  hh_link?: string;
  settings?: Record<string, any>;
  country?: 'Россия' | 'Казахстан' | 'Беларусь';
  city?: string;
  github?: string;
  whatsapp?: string;
  notifications_enabled?: boolean;
}

// Маппинг страны из бэкенда в фронтенд
const mapCountryFromBackend = (country: string | null): string => {
  if (!country) return '';
  const map: Record<string, string> = {
    'Россия': 'ru',
    'Казахстан': 'kz',
    'Беларусь': 'by',
  };
  return map[country] || '';
};

// Маппинг страны из фронтенда в бэкенд
const mapCountryToBackend = (country: string | undefined): 'Россия' | 'Казахстан' | 'Беларусь' | undefined => {
  if (!country) return undefined;
  const map: Record<string, 'Россия' | 'Казахстан' | 'Беларусь'> = {
    'ru': 'Россия',
    'kz': 'Казахстан',
    'by': 'Беларусь',
  };
  return map[country];
};

// Преобразование пользователя из формата бэкенда в формат фронтенда
const transformUserToProfileSettings = (backendUser: BackendUserResponse): ProfileSettings => {
  // Получаем telegram из settings, если он там есть
  const telegram = backendUser.settings?.telegram || '';
  
  return {
    fullName: `${backendUser.first_name} ${backendUser.last_name}`.trim(),
    country: mapCountryFromBackend(backendUser.country),
    city: backendUser.city || undefined,
    email: backendUser.email,
    phone: backendUser.phone || undefined,
    telegram: telegram || undefined,
    github: backendUser.github || undefined,
    whatsapp: backendUser.whatsapp || undefined,
    avatarUrl: backendUser.avatar_url || undefined,
  };
};

// Преобразование данных профиля из формата фронтенда в формат бэкенда
const transformProfileSettingsToUserUpdate = (payload: UpdateProfileSettingsPayload): BackendUserUpdate => {
  // Разделяем fullName на first_name и last_name
  const nameParts = payload.fullName.trim().split(' ');
  const first_name = nameParts[0] || '';
  const last_name = nameParts.slice(1).join(' ') || '';

  const update: BackendUserUpdate = {
    first_name: first_name || undefined,
    last_name: last_name || undefined,
    phone: payload.phone || undefined,
    avatar_url: payload.avatarUrl || undefined,
    country: mapCountryToBackend(payload.country),
    city: payload.city || undefined,
    github: payload.github || undefined,
    whatsapp: payload.whatsapp || undefined,
  };

  // Сохраняем telegram в settings
  // Примечание: settings полностью заменяется, поэтому если есть другие поля в settings,
  // они будут потеряны. Но для текущей задачи это приемлемо, так как мы используем settings только для telegram.
  if (payload.telegram !== undefined) {
    update.settings = {
      telegram: payload.telegram || null,
    };
  }

  return update;
};

export const getProfileSettings = async (): Promise<ProfileSettings> => {
  const { data } = await apiClient.get<BackendUserResponse>('/users/me');
  return transformUserToProfileSettings(data);
};

export const updateProfileSettings = async (
  payload: UpdateProfileSettingsPayload
): Promise<ProfileSettings> => {
  const backendPayload = transformProfileSettingsToUserUpdate(payload);
  const { data } = await apiClient.put<BackendUserResponse>('/users/me', backendPayload);
  return transformUserToProfileSettings(data);
};

export const getNotificationSettings = async (): Promise<NotificationSettings> => {
  const { data } = await apiClient.get<BackendUserResponse>('/users/me');
  return {
    emailNotificationsEnabled: data.notifications_enabled ?? true,
  };
};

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
};

export const getManagerProfileSettings = async (): Promise<ManagerProfileSettings> => {
  const { data } = await apiClient.get<ManagerProfileSettings>('/manager/settings/profile');
  return data;
};

export const updateManagerProfileSettings = async (
  payload: UpdateManagerProfileSettingsPayload
): Promise<ManagerProfileSettings> => {
  const { data } = await apiClient.put<ManagerProfileSettings>('/manager/settings/profile', payload);
  return data;
};

