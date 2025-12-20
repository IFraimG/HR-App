import { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '@shared/hooks/useAuth';
import { Button } from '@shared/ui/Button';
import { Input } from '@shared/ui/Input';
import { Checkbox } from '@shared/ui/Checkbox';
import { Card, CardHeader, CardTitle, CardContent } from '@shared/ui/Card';
import { formatPhoneNumber, normalizePhoneNumber } from '@shared/lib/utils';

export const RegisterPage = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'candidate' | 'hr_manager'>('candidate');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [error, setError] = useState('');
  const { register, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Получаем returnUrl из query параметров
  const searchParams = new URLSearchParams(location.search);
  const returnUrl = searchParams.get('returnUrl');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Валидация
    if (!firstName.trim() || firstName.length > 100) {
      setError('Имя должно содержать от 1 до 100 символов');
      return;
    }

    if (!lastName.trim() || lastName.length > 100) {
      setError('Фамилия должна содержать от 1 до 100 символов');
      return;
    }

    if (password.length < 6) {
      setError('Пароль должен содержать минимум 6 символов');
      return;
    }

    if (password !== confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }

    if (!acceptTerms) {
      setError('Необходимо принять пользовательское соглашение');
      return;
    }

    const normalizedPhone = phone ? normalizePhoneNumber(phone) : undefined;
    if (phone && normalizedPhone && normalizedPhone.length < 10) {
      setError('Введите корректный номер телефона');
      return;
    }

    try {
      register(
        {
          email,
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          password,
          role,
          phone: normalizedPhone || undefined,
          accept_terms: true,
        },
        {
          onSuccess: () => {
            // Если есть returnUrl, перенаправляем туда, иначе в зависимости от роли пользователя
            if (returnUrl) {
              const decodedReturnUrl = decodeURIComponent(returnUrl);
              navigate(decodedReturnUrl, { replace: true });
            } else {
              if (role === 'hr_manager') {
                navigate('/manager/vacancies', { replace: true });
              } else {
                navigate('/', { replace: true });
              }
            }
          },
          onError: (err: Error) => {
            let errorMessage = 'Ошибка регистрации';
            
            if (err.message) {
              errorMessage = err.message;
            } else if (err instanceof Error) {
              errorMessage = err.message;
            }
            
            // Handle specific error cases
            if (errorMessage.includes('Network Error') || errorMessage.includes('ECONNREFUSED')) {
              errorMessage = 'Не удалось подключиться к серверу. Проверьте, запущен ли backend сервер.';
            } else if (errorMessage.includes('Email already registered') || errorMessage.includes('уже зарегистрирован')) {
              errorMessage = 'Этот email уже зарегистрирован. Используйте другой email или войдите в систему.';
            } else if (errorMessage.includes('User agreement') || errorMessage.includes('соглашение')) {
              errorMessage = 'Необходимо принять пользовательское соглашение';
            }
            
            setError(errorMessage);
          },
        }
      );
    } catch (err) {
      setError('Произошла ошибка при регистрации');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-color-3 via-color-2 to-color-1 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <Card className="border-0 shadow-xl bg-white/95 backdrop-blur-sm">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold text-color-1">
              Регистрация
            </CardTitle>
            <p className="text-sm text-gray-600 mt-2">
              Заполните форму для создания аккаунта
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Имя"
                  type="text"
                  placeholder="Иван"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                  maxLength={100}
                  className="border-2 border-color-2 focus:border-color-1 focus:ring-color-1/20"
                />
                <Input
                  label="Фамилия"
                  type="text"
                  placeholder="Иванов"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                  maxLength={100}
                  className="border-2 border-color-2 focus:border-color-1 focus:ring-color-1/20"
                />
              </div>
              <Input
                label="Email адрес"
                type="email"
                placeholder="example@mail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="border-2 border-color-2 focus:border-color-1 focus:ring-color-1/20"
              />
              <Input
                label="Пароль"
                type="password"
                placeholder="Минимум 6 символов"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="border-2 border-color-2 focus:border-color-1 focus:ring-color-1/20"
              />
              <Input
                label="Подтвердите пароль"
                type="password"
                placeholder="Повторите пароль"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="border-2 border-color-2 focus:border-color-1 focus:ring-color-1/20"
              />
              <Input
                label="Номер телефона"
                type="tel"
                placeholder="+7 (999) 123-45-67"
                value={phone}
                onChange={(e) => {
                  const formatted = formatPhoneNumber(e.target.value);
                  setPhone(formatted);
                }}
                className="border-2 border-color-2 focus:border-color-1 focus:ring-color-1/20"
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Роль
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as 'candidate' | 'hr_manager')}
                  className="w-full h-12 rounded-lg border-2 border-color-2 bg-white px-4 py-2 text-sm focus:border-color-1 focus:outline-none focus:ring-2 focus:ring-color-1/20"
                >
                  <option value="candidate">Ищу работу</option>
                  <option value="hr_manager">Предлагаю работу</option>
                </select>
              </div>
              <Checkbox
                label={
                  <span>
                    Я принимаю{' '}
                    <Link to="/terms" className="text-color-1 hover:underline">
                      пользовательское соглашение
                    </Link>
                  </span>
                }
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                required
              />
              {error && (
                <div className="p-3 rounded-lg bg-color-5/10 border border-color-5">
                  <p className="text-sm text-color-5">{error}</p>
                </div>
              )}
              <Button
                type="submit"
                className="w-full bg-color-1 hover:bg-color-1/90 text-white font-semibold py-3 rounded-lg transition-all shadow-md hover:shadow-lg"
                isLoading={isLoading}
              >
                Зарегистрироваться
              </Button>
              <p className="text-center text-sm text-gray-600">
                Уже есть аккаунт?{' '}
                <Link 
                  to={returnUrl ? `/login?returnUrl=${encodeURIComponent(returnUrl)}` : '/login'} 
                  className="text-color-1 hover:underline font-medium"
                >
                  Войти
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
