import { GuestTestState } from "@entities/guest-test";

// Initial state factory
export const createInitialState = (token: string, vacancyId: number): GuestTestState => ({
    token,
    vacancyId,
    resume_id: undefined,
    currentStep: 'contact',
    steps: {
      contact: {
        status: 'active',
        data: null,
        error: undefined,
      },
      resume: {
        status: 'locked',
        data: null,
        error: undefined,
      },
      test: {
        status: 'locked',
        data: null,
        error: undefined,
      },
    },
    lastSaved: new Date().toISOString(),
    isSubmitting: false,
})