import { Answer } from "@shared/lib";


// Test submission payload
export interface TestSubmissionPayload {
    applicationId: number,
    testId: number;
    vacancyId: string;
    answers: {
        answer: Answer
    }[]
}
  