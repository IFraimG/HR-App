export const applicationKeys = {
    all: ['applications'] as const,
    list: () => [...applicationKeys.all, 'list'] as const,
};

export * from './model/schemas';
export * from './model/dto'
export * from './model/mapper'
export * from './model/transform'
export * from './api/hooks'
export * from './api/requests'