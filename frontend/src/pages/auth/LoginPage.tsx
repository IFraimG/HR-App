import { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '@shared/hooks/useAuth';
import { Button } from '@shared/ui/Button';
import { Input } from '@shared/ui/Input';
import { Card, CardHeader, CardTitle, CardContent } from '@shared/ui/Card';
import { formatPhoneNumber, normalizePhoneNumber } from '@shared/lib/utils';

export const LoginPage = () => {
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Получаем returnUrl из query параметров
  const searchParams = new URLSearchParams(location.search);
  const returnUrl = searchParams.get('returnUrl');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!emailOrPhone.trim()) {
      setError('Введите email или номер телефона');
      return;
    }

    if (!password) {
      setError('Введите пароль');
      return;
    }

    // Определяем, это email или телефон
    const isEmail = emailOrPhone.includes('@');
    let normalizedValue = emailOrPhone.trim();

    if (!isEmail) {
      // Это телефон - нормализуем
      const normalizedPhone = normalizePhoneNumber(emailOrPhone);
      if (normalizedPhone.length < 10) {
        setError('Введите корректный номер телефона');
        return;
      }
      normalizedValue = normalizedPhone;
    }
    
    try {
      login(
        { emailOrPhone: normalizedValue, password },
        {
          onSuccess: (data) => {
            // Если есть returnUrl, перенаправляем туда, иначе в зависимости от роли пользователя
            if (returnUrl) {
              const decodedReturnUrl = decodeURIComponent(returnUrl);
              navigate(decodedReturnUrl, { replace: true });
            } else {
              const userRole = data?.user?.role;
              if (userRole === 'candidate') {
                navigate('/candidate/vacancies', { replace: true });
              } else if (userRole === 'hr_manager') {
                navigate('/manager/vacancies', { replace: true });
              } else {
                navigate('/', { replace: true });
              }
            }
          },
          onError: (err: Error) => {
            let errorMessage = 'Неверный email/телефон или пароль';
            
            if (err.message) {
              errorMessage = err.message;
            } else if (err instanceof Error) {
              errorMessage = err.message;
            }
            
            // Handle specific error cases
            if (errorMessage.includes('Network Error') || errorMessage.includes('ECONNREFUSED')) {
              errorMessage = 'Не удалось подключиться к серверу. Проверьте, запущен ли backend сервер.';
            } else if (errorMessage.includes('Incorrect email/phone or password') || errorMessage.includes('401')) {
              errorMessage = 'Неверный email/телефон или пароль';
            }
            
            setError(errorMessage);
          },
        }
      );
    } catch (err) {
      setError('Произошла ошибка при входе');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-color-3 via-color-2 to-color-1 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <Card className="border-0 shadow-xl bg-white/95 backdrop-blur-sm">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold text-color-1">Вход в систему</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <Input
                label="Email или номер телефона"
                type="text"
                placeholder="example@mail.com или +7 (999) 123-45-67"
                value={emailOrPhone}
                onChange={(e) => {
                  const value = e.target.value;
                  // Проверяем, является ли это email (содержит @ или буквы)
                  const isEmail = value.includes('@') || /[a-zA-Z]/.test(value);
                  
                  if (isEmail) {
                    // Это email - не форматируем, разрешаем свободный ввод
                    setEmailOrPhone(value);
                  } else {
                    // Это телефон - форматируем
                    const formatted = formatPhoneNumber(value);
                    setEmailOrPhone(formatted);
                  }
                }}
                required
                className="border-2 border-color-2 focus:border-color-1 focus:ring-color-1/20"
              />
              <Input
                label="Пароль"
                type="password"
                placeholder="Введите пароль"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="border-2 border-color-2 focus:border-color-1 focus:ring-color-1/20"
              />
              {error && <p className="text-sm text-color-5">{error}</p>}
              <Button
                type="submit"
                className="w-full bg-color-1 hover:bg-color-1/90 text-white font-semibold py-3 rounded-lg transition-all shadow-md hover:shadow-lg"
                isLoading={isLoading}
              >
                Войти
              </Button>
              <p className="text-center text-sm text-gray-600">
                Нет аккаунта?{' '}
                <Link 
                  to={returnUrl ? `/register?returnUrl=${encodeURIComponent(returnUrl)}` : '/register'} 
                  className="text-color-1 hover:underline font-medium"
                >
                  Зарегистрироваться
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
