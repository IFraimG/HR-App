import { ResumeData } from "@entities/guest-test";

export interface ImportHHResponse {
    success: boolean;
    resumeData?: ResumeData;
    error?: string;
}
  