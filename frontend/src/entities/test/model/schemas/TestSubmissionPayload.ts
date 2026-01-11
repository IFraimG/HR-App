import { Answer } from "@shared/lib";


// Test submission payload
export interface TestSubmissionPayload {
    testId: number;
    vacancyId: string;
    answers: {
        answer: Answer
    }[]
}
  