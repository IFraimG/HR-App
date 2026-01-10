
import { ContactData } from "./ContactData";
import { ResumeData, StepState, TestData } from "./StepState";

// Complete guest test state
export interface GuestTestState {
    token: string;
    vacancyId: number;
    currentStep: GuestTestStep;
    resume_id?: number
    steps: {
      contact: StepState<ContactData>;
      resume: StepState<ResumeData>;
      test: StepState<TestData>;
    };
    lastSaved: string; // ISO timestamp
    isSubmitting: boolean;
}


// Available steps in the guest test flow
export type GuestTestStep = 'contact' | 'resume' | 'test';
