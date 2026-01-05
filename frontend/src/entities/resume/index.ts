export const resumeKeys = {
    all: ['resumes'] as const,
    list: () => [...resumeKeys.all, 'list'] as const,
    detail: (id: string) => [...resumeKeys.all, id] as const,
    myResume: (id?: string) => [...resumeKeys.all, 'me', id || 'default'] as const,
    profileMini: () => [...resumeKeys.all, 'profile-mini'] as const,
  };
  

export * from './model/schemas';
export * from './api/queries'
export * from './model/mapper'
export * from './model/transform'
export * from './model/dto'
export * from './api/requests'


