
export const settingsKeys = {
    all: ['settings'] as const,
    profile: () => [...settingsKeys.all, 'profile'] as const,
    notifications: () => [...settingsKeys.all, 'notifications'] as const,
    managerProfile: () => [...settingsKeys.all, 'manager', 'profile'] as const,
};
    