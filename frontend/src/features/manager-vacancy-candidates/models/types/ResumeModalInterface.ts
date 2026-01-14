import { LogsForSupport } from "@shared/api";

export interface ResumeModalInterface {
    isOpen: boolean;
    resumeId: string | null;
    candidateName: string;
    supportData: LogsForSupport | null
}