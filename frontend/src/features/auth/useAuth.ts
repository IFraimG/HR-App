import { useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { User } from '@shared/lib';
import { useAuthStore } from './lib/store/authStore';
import { UserDataInRegister } from './model/schemas/UserDataInRegister';
import { useAuthMe } from './api/hooks/useAuthMe';
import { useLogin } from './api/hooks/useLogin';
import { useRegistration } from './api/hooks/useRegistration';
import { useLogout } from './api/hooks/useLogout';

// const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const useAuth = () => {
  const { user, setUser, clearUser } = useAuthStore();
  const queryClient = useQueryClient();

  const loginMutation = useLogin()
  const registerMutation = useRegistration()
  const logoutMutation = useLogout()

  // Мемоизируем проверку токена, чтобы избежать лишних перезапусков
  const hasToken = useMemo(() => !!localStorage.getItem('authToken'), []);
  
  // Обновляем hasToken только когда токен действительно меняется
  const [tokenExists, setTokenExists] = useState(hasToken);
  
  useEffect(() => {
    const checkToken = () => {
      const token = !!localStorage.getItem('authToken');
      // Обновляем только если значение изменилось
      setTokenExists((prev) => {
        if (prev !== token) {
          return token;
        }
        return prev;
      });
    };
    
    // Проверяем токен при монтировании
    checkToken();
    
    // Слушаем изменения в localStorage (для других вкладок/окон)
    const handleStorageChange = (e: StorageEvent) => {
      // Обрабатываем только изменения токена
      if (e.key === 'authToken' || e.key === null) {
        checkToken();
      }
    };
    
    // Слушаем кастомное событие от interceptor (для того же окна)
    const handleAuthTokenRemoved = () => {
      checkToken();
      // Очищаем пользователя при удалении токена
      clearUser();
      queryClient.setQueryData(['user'], null);
      queryClient.removeQueries({ queryKey: ['user'] });
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('authTokenRemoved', handleAuthTokenRemoved);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('authTokenRemoved', handleAuthTokenRemoved);
    };
  }, [clearUser, queryClient]); // Добавляем зависимости для clearUser и queryClient

  // Мемоизируем условие для enabled, чтобы избежать лишних перезапусков запроса
  const shouldFetchUser = useMemo(() => tokenExists && !user, [tokenExists, user]);
  
  const { data: currentUser, error: currentUserError, isLoading: isLoadingUser } = useAuthMe(shouldFetchUser, user)

  // Обработка ошибки аутентификации - очищаем токен и пользователя
  useEffect(() => {
    if (currentUserError && tokenExists) {
      // Если запрос /auth/me вернул ошибку (например, 401), токен невалидный
      const errorStatus = (currentUserError as any)?.response?.status;
      if (errorStatus === 401 || errorStatus === 403) {
        localStorage.removeItem('authToken');
        setTokenExists(false);
        clearUser();
        queryClient.setQueryData(['user'], null);
        queryClient.removeQueries({ queryKey: ['user'] });
        // Отключаем запрос, чтобы избежать повторных попыток
        queryClient.cancelQueries({ queryKey: ['user'] });
      }
    }
  }, [currentUserError, tokenExists, clearUser, queryClient]);

  const login = (
    credentials: { emailOrPhone: string; password: string },
    options?: { onSuccess?: (data?: { user: User; token: string }) => void; onError?: (error: Error) => void }
  ) => {
    loginMutation.mutate(credentials, {
      onSuccess: (data) => {
        localStorage.setItem('authToken', data.token);
        setTokenExists(true);
        setUser(data.user);
        if (options?.onSuccess) {
          options.onSuccess(data);
        }
      },
      onError: (error) => {
        if (options?.onError) {
          options.onError(error as Error);
        }
      },
    });
  };

  const register = (
    userData: UserDataInRegister,
    options?: { onSuccess?: () => void; onError?: (error: Error) => void }
  ) => {
    registerMutation.mutate(userData, {
      onSuccess: (data) => {
        localStorage.setItem('authToken', data.token);
        setTokenExists(true);
        setUser(data.user);

        if (options?.onSuccess) {
          options.onSuccess();
        }
      },
      onError: (error) => {
        if (options?.onError) {
          options.onError(error as Error);
        }
      },
    });
  };

  const logout = (options?: { onSuccess?: () => void; onError?: (error: Error) => void }) => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        localStorage.removeItem('authToken');
        setTokenExists(false);
        clearUser();

        if (options?.onSuccess) {
          options.onSuccess();
        }
      },
      onError: (error) => {
        if (options?.onError) {
          options.onError(error as Error);
        }
      },
    });
  };

  // Определяем финального пользователя и статус аутентификации
  const finalUser = useMemo(() => currentUser || user, [currentUser, user]);
  
  // Если идет загрузка пользователя и есть токен, не меняем статус аутентификации
  // Это предотвращает мигание между авторизованным/неавторизованным состоянием
  const isAuthenticated = useMemo(() => {
    return tokenExists 
      ? (isLoadingUser ? !!user : !!finalUser) // Во время загрузки используем сохраненного пользователя
      : !!finalUser; // Если токена нет, используем только финального пользователя
  }, [tokenExists, isLoadingUser, user, finalUser]);

  return {
    user: finalUser,
    isAuthenticated,
    login,
    register,
    logout,
    isLoading: loginMutation.isPending || registerMutation.isPending || (tokenExists && isLoadingUser && !user),
  };
};

