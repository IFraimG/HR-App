import { useState } from 'react';
import { Button } from '@shared/ui/Button';
import { Input } from '@shared/ui/Input';
import { formatPhoneNumber } from '@shared/lib';

interface LoginFormProps {
  onSubmit: (data: { phone: string; password: string }) => void;
  isLoading?: boolean;
  error?: string;
}

// NOT USED!
export const LoginForm = ({ onSubmit, isLoading, error }: LoginFormProps) => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ phone, password });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Номер телефона"
        type="tel"
        placeholder="+7 (999) 123-45-67"
        value={phone}
        onChange={(e) => {
          const formatted = formatPhoneNumber(e.target.value);
          setPhone(formatted);
        }}
        required
      />
      <Input
        label="Пароль"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <Button type="submit" className="w-full" isLoading={isLoading}>
        Войти
      </Button>
    </form>
  );
};

