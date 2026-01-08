import { apiClient } from "@shared/config/api";
import { User } from "@shared/lib";
import { useQuery } from "@tanstack/react-query";

export const useAuthMe = (shouldFetchUser: boolean, user: User | null) => {
    return useQuery<User>({
        queryKey: ['user'],
        queryFn: async () => {
          const { data } = await apiClient.get<User>('/auth/me');
          return data;
        },
        enabled: shouldFetchUser, // Запрашиваем только если есть токен и нет пользователя
        initialData: user || undefined,
        staleTime: 5 * 60 * 1000, // 5 minutes
        refetchOnWindowFocus: false,
        refetchOnMount: false, // Не перезапрашивать при монтировании, если есть initialData
        refetchOnReconnect: false, // Не перезапрашивать при переподключении
        retry: false, // Не повторять запрос при ошибке
        gcTime: 5 * 60 * 1000, // Время хранения в кэше (ранее cacheTime)
    })
}