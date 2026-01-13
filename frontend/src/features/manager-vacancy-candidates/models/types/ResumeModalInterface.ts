import { DataFromLogsForSupport } from "@shared/api";

export interface ResumeModalInterface {
    isOpen: boolean;
    resumeId: string | null;
    candidateName: string;
    supportData: DataFromLogsForSupport | null
}