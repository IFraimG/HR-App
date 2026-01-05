export const testKeys = {
  all: ['tests'] as const,
  byVacancy: (vacancyId: string) => [...testKeys.all, 'vacancy', vacancyId] as const,
  byId: (testId: number) => [...testKeys.all, 'id', testId] as const,
  attempts: (vacancyId: string) => [...testKeys.all, 'attempts', vacancyId] as const,
};

export * from './api/requests'
export * from './api/queries'
export * from './model/transform'
export * from './model/schemas'
