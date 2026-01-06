import { Resume } from "@entities/resume";
import { Answer } from "@shared/lib";

// Complete guest test state
export interface GuestTestState {
    token: string;
    vacancyId: string;
    currentStep: GuestTestStep;
    steps: {
      contact: StepState<ContactData>;
      resume: StepState<ResumeData>;
      test: StepState<TestData>;
    };
    lastSaved: string; // ISO timestamp
    isSubmitting: boolean;
}


// Step configuration with status and data
export interface StepState<T> {
    status: StepStatus;
    data: T | null;
    error?: string;
}

// Step status for FSM: LOCKED → ACTIVE → COMPLETED
export type StepStatus = 'locked' | 'active' | 'completed';


// Available steps in the guest test flow
export type GuestTestStep = 'contact' | 'resume' | 'test';


// Contact verification data (Step 1)
export interface ContactData {
    email: string;
    phone: string;
}

// Resume data (Step 2) - reuse existing Resume type
export type ResumeData = Partial<Resume>;


// Test data (Step 3)
export interface TestData {
    answers: Record<string, Answer['value']>;
    coverLetter: string;
}  