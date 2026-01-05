import { useEffect, useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@shared/config/api';
import { useAuthStore } from '@shared/store/authStore';
import type { User } from '@shared/lib';
import type { AuthResponse } from '@shared/api';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const useAuth = () => {
  const { user, setUser, clearUser } = useAuthStore();
  const queryClient = useQueryClient();

  const loginMutation = useMutation({
    mutationFn: async (credentials: { emailOrPhone: string; password: string }) => {
      try {
        // Real API call - backend expects email_or_phone
        const { data } = await apiClient.post<AuthResponse>('/auth/login', {
          email_or_phone: credentials.emailOrPhone,
          password: credentials.password,
        });
        
        // Transform backend response to frontend format
        return {
          user: data.user,
          token: data.access_token,
        };
      } catch (error: any) {
        // Improve error messages from backend
        if (error.response?.data?.detail) {
          const detail = error.response.data.detail;
          if (detail.includes('Incorrect email/phone or password')) {
            throw new Error('Неверный email/телефон или пароль');
          }
          throw new Error(detail);
        }
        if (error.message) {
          throw error;
        }
        throw new Error('Ошибка при входе. Попробуйте еще раз.');
      }
    },
    onSuccess: (data) => {
      localStorage.setItem('authToken', data.token);
      setTokenExists(true);
      setUser(data.user);
      queryClient.setQueryData(['user'], data.user);
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (userData: {
      email: string;
      first_name: string;
      last_name: string;
      password: string;
      role: 'candidate' | 'hr_manager' | 'admin';
      phone?: string;
      company_id?: number;
      hh_link?: string;
      country?: 'Россия' | 'Казахстан' | 'Беларусь';
      city?: string;
      github?: string;
      whatsapp?: string;
      accept_terms: boolean;
    }) => {
      try {
        // Register endpoint returns only UserResponse (no token)
        await apiClient.post<User>('/auth/register', userData);
        
        // After registration, automatically login to get token
        // Use email for login (phone might not be set)
        const loginCredentials = userData.email 
          ? { email_or_phone: userData.email, password: userData.password }
          : userData.phone
          ? { email_or_phone: userData.phone, password: userData.password }
          : null;
        
        if (!loginCredentials) {
          throw new Error('Email обязателен для регистрации');
        }
        
        // Wait a bit for DB to be ready (sometimes there's a small delay)
        await new Promise((resolve) => setTimeout(resolve, 500));
        
        // Try login with retry
        let loginData;
        let retries = 3;
        while (retries > 0) {
          try {
            const response = await apiClient.post<AuthResponse>('/auth/login', loginCredentials);
            loginData = response.data;
            break;
          } catch (loginError: any) {
            retries--;
            if (retries === 0) {
              // If login fails, throw a more descriptive error
              const errorMessage = loginError.response?.data?.detail || loginError.message || 'Не удалось войти после регистрации';
              throw new Error(`Регистрация прошла успешно, но не удалось войти: ${errorMessage}. Попробуйте войти вручную.`);
            }
            // Wait before retry
            await new Promise((resolve) => setTimeout(resolve, 1000));
          }
        }
        
        if (!loginData) {
          throw new Error('Не удалось получить токен после регистрации');
        }
        
        // Return in frontend format
        return {
          user: loginData.user,
          token: loginData.access_token,
        };
      } catch (error: any) {
        // Improve error messages from backend
        if (error.response?.data?.detail) {
          const detail = error.response.data.detail;
          if (detail.includes('Email already registered') || detail.includes('already registered')) {
            throw new Error('Этот email уже зарегистрирован');
          }
          if (detail.includes('User agreement must be accepted')) {
            throw new Error('Необходимо принять пользовательское соглашение');
          }
          throw new Error(detail);
        }
        if (error.message) {
          throw error;
        }
        throw new Error('Ошибка при регистрации. Попробуйте еще раз.');
      }
    },
    onSuccess: (data) => {
      localStorage.setItem('authToken', data.token);
      setTokenExists(true);
      setUser(data.user);
      queryClient.setQueryData(['user'], data.user);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      try {
        await apiClient.post('/auth/logout');
      } catch (error) {
        // Даже если запрос не удался, продолжаем logout на клиенте
      }
    },
    onSuccess: () => {
      localStorage.removeItem('authToken');
      setTokenExists(false);
      clearUser();
      queryClient.clear();
    },
  });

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
  
  const { data: currentUser, error: currentUserError, isLoading: isLoadingUser } = useQuery<User>({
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
  });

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
    userData: {
      email: string;
      first_name: string;
      last_name: string;
      password: string;
      role: 'candidate' | 'hr_manager' | 'admin';
      phone?: string;
      company_id?: number;
      hh_link?: string;
      country?: 'Россия' | 'Казахстан' | 'Беларусь';
      city?: string;
      github?: string;
      whatsapp?: string;
      accept_terms: boolean;
    },
    options?: { onSuccess?: () => void; onError?: (error: Error) => void }
  ) => {
    registerMutation.mutate(userData, {
      onSuccess: () => {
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

