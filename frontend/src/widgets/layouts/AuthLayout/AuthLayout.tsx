import { ReactNode, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@features/auth/useAuth';

interface AuthLayoutProps {
  children: ReactNode;
}

export const AuthLayout = ({ children }: AuthLayoutProps) => {
  const { isAuthenticated, user, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const hasRedirected = useRef(false);
  const redirectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Не делаем редирект во время загрузки
    if (isLoading) {
      return;
    }

    // Предотвращаем бесконечные редиректы - редиректим только один раз
    if (hasRedirected.current) {
      return;
    }

    // Если пользователь уже авторизован, перенаправляем его
    // Но только если мы на странице авторизации (login/register)
    const isOnAuthPage = location.pathname === '/login' || location.pathname === '/register';
    
    if (isAuthenticated && user && isOnAuthPage) {
      // Проверяем, есть ли returnUrl в query параметрах
      const searchParams = new URLSearchParams(location.search);
      const returnUrl = searchParams.get('returnUrl');
      
      let targetPath: string | null = null;
      
      if (returnUrl) {
        // Используем returnUrl, если он есть
        targetPath = decodeURIComponent(returnUrl);
      } else {
        // Иначе используем дефолтный путь в зависимости от роли
        targetPath = user.role === 'candidate' 
          ? '/candidate/vacancies' 
          : user.role === 'hr_manager' 
          ? '/manager/candidates'
          : null;
      }

      if (targetPath) {
        hasRedirected.current = true;
        // Используем небольшую задержку, чтобы избежать конфликтов с другими редиректами
        redirectTimeoutRef.current = setTimeout(() => {
          navigate(targetPath!, { replace: true });
        }, 100);
      }
    }

    return () => {
      if (redirectTimeoutRef.current) {
        clearTimeout(redirectTimeoutRef.current);
      }
    };
  }, [isAuthenticated, user, navigate, location.pathname, isLoading]);

  // Сбрасываем флаг при изменении пути на страницы авторизации
  useEffect(() => {
    if (location.pathname === '/login' || location.pathname === '/register') {
      hasRedirected.current = false;
    }
  }, [location.pathname]);

  return <>{children}</>;
};



