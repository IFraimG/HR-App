import { DataFromLogsForSupport } from "@shared/api";


export interface RankedCandidate {
    id: string;
    fullName: string;
    age: number | null;
    level: 'Junior' | 'Middle' | 'Senior' | string;
    experienceYears: number | null;
    experienceMonths: number | null;
    overallScore: number;
    matchScore: number;
    testScore?: { earned: number; total: number } | null;
    coverLetter?: string | null;
    reason?: string | null;
    isFavorite?: boolean;
    resumeId?: number;
    status: string;
    archived: boolean;
    supportData: DataFromLogsForSupport 
}