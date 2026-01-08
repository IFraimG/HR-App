
export const applicationKeys = {
    all: ['applications'] as const,
    list: () => [...applicationKeys.all, 'list'] as const,
}