import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import type { GuestTestStep } from '@entities/guest-test';
import { ContactVerificationStep } from '@features/contact-verification-step';
import { ResumeBuilderStep } from '@features/resume-builder-step'
import { TestStep } from '@features/test-step';
import { useGuestTestMainStore } from '@entities/guest-test';
import { ProgressSteps } from '@features/progress-step';
import { GuestTestError } from '@widgets/errors';
import { GuestTestLoading } from '@widgets/loaders';
import { SuccessModal } from '@widgets/success-modal';
import { Button } from '@shared/ui/Button';
import { HelpModalAdvance } from '@widgets/help-modal';


export const GuestTestPage = () => {
  const { vacancyId } = useParams<{ vacancyId: string }>();
  // const { currentStep, steps, goToStep, initializeFromToken, clearState }
  const currentStep = useGuestTestMainStore((state) => state.currentStep)
  const steps = useGuestTestMainStore((state) => state.steps)
  const goToStep = useGuestTestMainStore((state) => state.goToStep)
  const initializeFromToken = useGuestTestMainStore((state) => state.initializeFromToken)

  const [isValidatingToken, setIsValidatingToken] = useState(true);
  const [isOpenHelpModal, setOpenHelpModal] = useState(false);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Initialize store with vacancyId
  useEffect(() => {
    const init = async () => {
      if (!vacancyId) {
        setTokenError('ID теста отсутствует');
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

  const handleHelpModal = (isOpen: boolean) => {
    setOpenHelpModal(isOpen)
  }

  // Loading state
  if (isValidatingToken) {
    <GuestTestLoading />
  }

  // Error state
  if (tokenError) {
    <GuestTestError tokenError={ tokenError } />
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <HelpModalAdvance isHelpModalOpen={isOpenHelpModal} handleHelpModal={handleHelpModal} />
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Прохождение теста</h1>
            <p className="text-gray-600">
              Заполните форму и пройдите тест для отклика на вакансию
            </p>
          </div>
          <Button variant="primary" size="md" className="sm:flex" onClick={() => handleHelpModal(true)}>
              Помощь
          </Button>
        </div>

        {/* Progress Steps */}
        <ProgressSteps steps={ steps } goToStep={ goToStep } currentStep={ currentStep } />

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
      <SuccessModal isSuccessModalOpen={ isSuccessModalOpen } setIsSuccessModalOpen={ setIsSuccessModalOpen } />
    </div>
  )
}

