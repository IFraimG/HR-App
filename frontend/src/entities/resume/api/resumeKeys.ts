
export const resumeKeys = {
    all: ['resumes'] as const,
    list: () => [...resumeKeys.all, 'list'] as const,
    detail: (id: string) => [...resumeKeys.all, id] as const,
    myResume: (id?: string) => [...resumeKeys.all, 'me', id || 'default'] as const,
    profileMini: () => [...resumeKeys.all, 'profile-mini'] as const,
}
  
