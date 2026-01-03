import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGuestTestStore } from '@entities/guest-test';
import type { GuestTestStep } from '@entities/guest-test';
import { ContactVerificationStep } from './steps/ContactVerificationStep';
import { ResumeBuilderStep } from './steps/ResumeBuilderStep';
import { TestStep } from './steps/TestStep';
import { Button } from '@shared/ui/Button';
import { Modal } from '@shared/ui/Modal';
import { cn } from '@shared/lib/utils';

const STEPS: { id: GuestTestStep; label: string; number: number }[] = [
  { id: 'contact', label: 'Контактные данные', number: 1 },
  { id: 'resume', label: 'Резюме', number: 2 },
  { id: 'test', label: 'Тест', number: 3 },
];

export const GuestTestPage = () => {
  const { vacancyId } = useParams<{ vacancyId: string }>();
  const navigate = useNavigate();
  const { currentStep, steps, goToStep, initializeFromToken, clearState } = useGuestTestStore();

  const [isValidatingToken, setIsValidatingToken] = useState(true);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Initialize store with vacancyId
  useEffect(() => {
    const init = async () => {
      if (!vacancyId) {
        setTokenError('ID вакансии отсутствует');
        setIsValidatingToken(false);
        return;
      }

      try {
        // Use vacancyId as token (for localStorage key uniqueness)
        const token = `vacancy_${vacancyId}`;
        
        // Initialize store with token and vacancyId
        initializeFromToken(token, vacancyId);
        setIsValidatingToken(false);
      } catch (error) {
        console.error('Initialization failed:', error);
        setTokenError('Ошибка загрузки. Попробуйте еще раз.');
        setIsValidatingToken(false);
      }
    };

    init();
  }, [vacancyId, initializeFromToken]);

  // Warn before leaving page with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges && steps.test.status !== 'completed') {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges, steps.test.status]);

  // Track unsaved changes
  useEffect(() => {
    const hasData =
      steps.contact.data !== null || steps.resume.data !== null || steps.test.data !== null;
    setHasUnsavedChanges(hasData && steps.test.status !== 'completed');
  }, [steps]);

  const handleStepComplete = (step: GuestTestStep) => {
    if (step === 'test') {
      // Test submitted successfully
      setIsSuccessModalOpen(true);
      setHasUnsavedChanges(false);
    }
  };

  const handleStepClick = (stepId: GuestTestStep) => {
    const step = steps[stepId];
    if (step.status !== 'locked') {
      goToStep(stepId);
    }
  };

  const handleSuccessModalClose = () => {
    setIsSuccessModalOpen(false);
    clearState();
    // Optionally redirect to a thank you page or vacancy list
    navigate('/');
  };

  // Loading state
  if (isValidatingToken) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent mb-4" />
          <p className="text-gray-600">Загрузка...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (tokenError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6">
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
              <svg
                className="h-6 w-6 text-red-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Ошибка доступа</h3>
            <p className="text-sm text-gray-600 mb-6">{tokenError}</p>
            <Button onClick={() => navigate('/')} variant="outline">
              На главную
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Прохождение теста</h1>
          <p className="text-gray-600">
            Заполните форму и пройдите тест для отклика на вакансию
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {STEPS.map((step, index) => {
              const stepStatus = steps[step.id].status;
              const isActive = currentStep === step.id;
              const isCompleted = stepStatus === 'completed';
              const isLocked = stepStatus === 'locked';

              return (
                <div key={step.id} className="flex items-center flex-1">
                  <div
                    className="flex flex-col items-center cursor-pointer"
                    onClick={() => handleStepClick(step.id)}
                    role="button"
                    tabIndex={isLocked ? -1 : 0}
                    aria-label={`Перейти к шагу ${step.number}: ${step.label}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        handleStepClick(step.id);
                      }
                    }}
                  >
                    <div
                      className={cn(
                        'flex items-center justify-center w-10 h-10 rounded-full border-2 font-semibold transition-colors',
                        isCompleted &&
                          'bg-green-500 border-green-500 text-white',
                        isActive && !isCompleted &&
                          'bg-blue-600 border-blue-600 text-white',
                        !isActive && !isCompleted && !isLocked &&
                          'bg-white border-gray-300 text-gray-600 hover:border-blue-400',
                        isLocked && 'bg-gray-100 border-gray-300 text-gray-400 cursor-not-allowed'
                      )}
                    >
                      {isCompleted ? (
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={3}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      ) : (
                        step.number
                      )}
                    </div>
                    <p
                      className={cn(
                        'mt-2 text-xs font-medium text-center',
                        isActive ? 'text-blue-600' : 'text-gray-600'
                      )}
                    >
                      {step.label}
                    </p>
                  </div>
                  {index < STEPS.length - 1 && (
                    <div
                      className={cn(
                        'flex-1 h-0.5 mx-4 transition-colors',
                        isCompleted ? 'bg-green-500' : 'bg-gray-300'
                      )}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          {currentStep === 'contact' && (
            <ContactVerificationStep onComplete={() => handleStepComplete('contact')} />
          )}
          {currentStep === 'resume' && (
            <ResumeBuilderStep
              onComplete={() => handleStepComplete('resume')}
              onBack={() => goToStep('contact')}
            />
          )}
          {currentStep === 'test' && (
            <TestStep
              onComplete={() => handleStepComplete('test')}
              onBack={() => goToStep('resume')}
            />
          )}
        </div>

        {/* Auto-save indicator */}
        <div className="mt-4 text-center">
          <p className="text-xs text-gray-500">
            ✓ Ваш прогресс автоматически сохраняется
          </p>
        </div>
      </div>

      {/* Success Modal */}
      <Modal
        isOpen={isSuccessModalOpen}
        onClose={handleSuccessModalClose}
        title="Спасибо за отклик!"
        className="max-w-md"
      >
        <div className="px-6 py-4">
          <div className="text-center mb-6">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
              <svg
                className="h-8 w-8 text-green-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <p className="text-gray-700 mb-2">
              Ваш тест успешно отправлен! Мы рассмотрим вашу заявку и свяжемся с вами в ближайшее
              время через HH или лично.
            </p>
            {/* <p className="text-sm text-gray-500">
              Для отслеживания статуса отклика вы можете зарегистрировать аккаунт.
            </p> */}
          </div>
          <div className="flex gap-3">
            <Button
              onClick={handleSuccessModalClose}
              variant="outline"
              className="flex-1"
            >
              Закрыть
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

