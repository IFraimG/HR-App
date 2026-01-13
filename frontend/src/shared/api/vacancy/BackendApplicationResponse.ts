import { LogsForSupport } from "./LogsForSupport";

// Backend application response structure for ranked candidates
export interface BackendApplicationResponse {
    id: number;
    vacancy_id: number;
    user_id: number;
    resume_id: number;
    cover_letter?: string | null;
    applied_at: string;
    status: string;
    test_id?: number | null;
    test_passed: boolean;
    test_score?: number | null;
    test_answers?: any;
    score?: number | null; // ML score
    reason?: string | null; // ML reason
    experience_months?: number | null;
    matched_skills?: string[] | null;
    archived: boolean;
    created_at: string;
    updated_at?: string | null;
    // Extended fields that might be included by backend
    candidate?: {
      id: number;
      first_name: string;
      last_name: string;
      email: string;
    };
    resume?: {
      id: number;
      position?: string | null;
      date_of_birth?: string | null;
    }
    json_logs: LogsForSupport
  }
  