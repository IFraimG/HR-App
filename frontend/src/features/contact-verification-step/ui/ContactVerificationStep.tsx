import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/ui/Card';
import { Input } from '@shared/ui/Input';
import { Button } from '@shared/ui/Button';
import { useGuestTestMainStore } from '@entities/guest-test'
import { appliedApplication } from '@entities/application/api/requests/appliedApplication';
import { useNavigate } from 'react-router-dom';

interface ContactVerificationStepProps {
  onComplete: () => void
}

export const ContactVerificationStep = ({ onComplete }: ContactVerificationStepProps) => {
  const navigate = useNavigate()
  const vacancyId = useGuestTestMainStore((state) => state.vacancyId)
  const steps = useGuestTestMainStore((state) => state.steps)
  const updateContactData = useGuestTestMainStore((state) => state.updateContactData)
  const completeStep = useGuestTestMainStore((state) => state.completeStep)
  const setStepError = useGuestTestMainStore((state) => state.setStepError)

  const contactStep = steps.contact;

  const [email, setEmail] = useState(contactStep.data?.email || '');
  const [phone, setPhone] = useState(contactStep.data?.phone || '');
  const [errors, setErrors] = useState<{ email?: string; phone?: string, repeatPerform?: string }>({});
  const [isVerifying, setIsVerifying] = useState(false);

  // Load saved data on mount
  useEffect(() => {
    if (contactStep.data) {
      setEmail(contactStep.data.email);
      setPhone(contactStep.data.phone);
    }
  }, [contactStep.data]);

  const validateEmail = (value: string): boolean => {
    if (!value.trim()) {
      setErrors((prev) => ({ ...prev, email: 'Email обязателен' }));
      return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      setErrors((prev) => ({ ...prev, email: 'Введите корректный email' }));
      return false;
    }
    
    setErrors((prev) => ({ ...prev, email: undefined }));
    return true;
  };

  const validatePhone = (value: string): boolean => {
    if (!value.trim()) {
      setErrors((prev) => ({ ...prev, phone: 'Номер телефона обязателен' }));
      return false;
    }
    
    // Simple phone validation (digits, spaces, +, -, (, ))
    const phoneRegex = /^[\d\s+\-()]+$/;
    if (!phoneRegex.test(value)) {
      setErrors((prev) => ({ ...prev, phone: 'Введите корректный номер телефона' }));
      return false;
    }
    
    setErrors((prev) => ({ ...prev, phone: undefined }));
    return true;
  };

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (errors.email) {
      validateEmail(value);
    }
  };

  const handlePhoneChange = (value: string) => {
    setPhone(value);
    if (errors.phone) {
      validatePhone(value);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all fields
    const isEmailValid = validateEmail(email);
    const isPhoneValid = validatePhone(phone);

    if (!isEmailValid || !isPhoneValid) {
      return;
    }

    setIsVerifying(true);
    setStepError('contact', undefined);

    try {
      // Call API to verify contact
      console.log(vacancyId)
      const data = await appliedApplication(vacancyId, phone, email)
      // const response = await verifyContact(vacancyId, { email, phone });

      if (!data.is_applied) {
        // Save data to store
        updateContactData({ email, phone });
        
        // Mark step as completed
        completeStep('contact');
        
        // Notify parent
        onComplete();
      } else {
        // setStepError('contact', response.message || 'Ошибка проверки данных');
        setStepError('contact', "Кандидат с такими данными уже зарегистрирован. В случае ошибки обратитесь в поддержку.");
        alert("Кандидат с такими данными уже зарегистрирован. В случае ошибки обратитесь в поддержку.")
        navigate("/")
      }
    } catch (error) {
      console.error('Failed to verify contact:', error);
      setStepError('contact', 'Ошибка при проверке данных. Попробуйте еще раз.');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Шаг 1: Контактные данные</CardTitle>
        <p className="text-sm text-gray-600 mt-2">
          Введите ваш email и номер телефона для продолжения
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {contactStep.error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{contactStep.error}</p>
            </div>
          )}

          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => handleEmailChange(e.target.value)}
            onBlur={() => validateEmail(email)}
            error={errors.email}
            placeholder="example@email.com"
            required
            disabled={isVerifying}
            autoComplete="email"
          />

          <Input
            label="Номер телефона"
            type="tel"
            value={phone}
            onChange={(e) => handlePhoneChange(e.target.value)}
            onBlur={() => validatePhone(phone)}
            error={errors.phone}
            placeholder="+7 (999) 123-45-67"
            required
            disabled={isVerifying}
            autoComplete="tel"
          />

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              className="flex-1"
              isLoading={isVerifying}
              disabled={isVerifying}
            >
              {isVerifying ? 'Проверка...' : 'Проверить'}
            </Button>
          </div>

          <div className="text-xs text-gray-500 mt-4">
            <p>
              Нажимая «Проверить», вы соглашаетесь с обработкой персональных данных.
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

