import { ContactData, GuestTestStep, ResumeData, StepState, TestData } from "@entities/guest-test";
import { cn } from "@shared/lib";


const STEPS: { id: GuestTestStep; label: string; number: number }[] = [
    { id: 'contact', label: 'Контактные данные', number: 1 },
    { id: 'resume', label: 'Резюме', number: 2 },
    { id: 'test', label: 'Тест', number: 3 },
]

interface ProgressStepsProps {
    steps: {
        contact: StepState<ContactData>
        resume: StepState<ResumeData>
        test: StepState<TestData>
    }
    goToStep: (step: GuestTestStep) => void
    currentStep: GuestTestStep
}

export const ProgressSteps = ({ steps, goToStep, currentStep }: ProgressStepsProps) => {


    const handleStepClick = (stepId: GuestTestStep) => {
        const step = steps[stepId];
        if (step.status !== 'locked') {
          goToStep(stepId);
        }
    }

    return (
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
    )
}