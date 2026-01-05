export const settingsKeys = {
    all: ['settings'] as const,
    profile: () => [...settingsKeys.all, 'profile'] as const,
    notifications: () => [...settingsKeys.all, 'notifications'] as const,
    managerProfile: () => [...settingsKeys.all, 'manager', 'profile'] as const,
  };
    
  
export * from './api/queries'
export * from './model/schemas'
export * from './api/requests'
export * from './model/dto'
export * from './model/mapper'
export * from './model/transform'