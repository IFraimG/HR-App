import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getProfileSettings,
  updateProfileSettings,
  getNotificationSettings,
  updateNotificationSettings,
  getManagerProfileSettings,
  updateManagerProfileSettings,
} from '../api/settingsApi';
import type {
  ProfileSettings,
  UpdateProfileSettingsPayload,
  NotificationSettings,
  UpdateNotificationSettingsPayload,
  ManagerProfileSettings,
  UpdateManagerProfileSettingsPayload,
} from '../types';
import { resumeKeys } from '@entities/resume/model/useResumes';

export const settingsKeys = {
  all: ['settings'] as const,
  profile: () => [...settingsKeys.all, 'profile'] as const,
  notifications: () => [...settingsKeys.all, 'notifications'] as const,
  managerProfile: () => [...settingsKeys.all, 'manager', 'profile'] as const,
};

export const useProfileSettings = () => {
  return useQuery<ProfileSettings>({
    queryKey: settingsKeys.profile(),
    queryFn: getProfileSettings,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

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
};

export const useNotificationSettings = () => {
  return useQuery<NotificationSettings>({
    queryKey: settingsKeys.notifications(),
    queryFn: getNotificationSettings,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useUpdateNotificationSettings = () => {
  const queryClient = useQueryClient();

  return useMutation<NotificationSettings, Error, UpdateNotificationSettingsPayload>({
    mutationFn: updateNotificationSettings,
    onSuccess: (data) => {
      queryClient.setQueryData(settingsKeys.notifications(), data);
    },
  });
};

export const useManagerProfileSettings = () => {
  return useQuery<ManagerProfileSettings>({
    queryKey: settingsKeys.managerProfile(),
    queryFn: getManagerProfileSettings,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useUpdateManagerProfileSettings = () => {
  const queryClient = useQueryClient();

  return useMutation<ManagerProfileSettings, Error, UpdateManagerProfileSettingsPayload>({
    mutationFn: updateManagerProfileSettings,
    onSuccess: (data) => {
      queryClient.setQueryData(settingsKeys.managerProfile(), data);
    },
  });
};

