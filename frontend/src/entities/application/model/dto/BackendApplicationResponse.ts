

// Backend application response structure
export interface BackendApplicationResponse {
    id: number;
    vacancy_id: number;
    user_id: number;
    resume_id: number;
    status: string;
    cover_letter?: string;
    applied_at: string;
    test_passed?: boolean;
    test_score?: number;
    test_answers?: any;
    experience_months?: number;
    matched_skills?: string[];
    vacancy?: {
      id: number;
      title: string;
      city?: string;
      salary_info?: {
        type: 'gross' | 'net';
        from?: number;
        to?: number;
        currency: 'RUB' | 'EUR' | 'USD';
      };
      description: string;
      skills?: string[];
      status: string;
      created_at: string;
      updated_at?: string;
    };
  }
  