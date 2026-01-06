import { ResumeData } from "../schemas/GuestTestState";

export interface ImportHHResponse {
    success: boolean;
    resumeData?: ResumeData;
    error?: string;
}
  