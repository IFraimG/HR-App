import { Resume } from "@entities/resume";
import { Answer } from "@shared/lib";

// Step configuration with status and data
export interface StepState<T> {
    status: StepStatus;
    data: T | null;
    error?: string;
}

// Step status for FSM: LOCKED → ACTIVE → COMPLETED
export type StepStatus = 'locked' | 'active' | 'completed';

// Resume data (Step 2) - reuse existing Resume type
export type ResumeData = Partial<Resume>;


// Test data (Step 3)
export interface TestData {
    test_id?: string
    answers: Record<string, Answer['value']>;
    coverLetter: string;
}  