import { Answer } from "@shared/lib";

// Test attempt (for backend response)
export interface TestAttempt {
    id: string;
    testId: string;
    vacancyId: string;
    candidateId: string;
    answers: Answer[];
    score?: number;
    completedAt?: string;
    startedAt: string;
}