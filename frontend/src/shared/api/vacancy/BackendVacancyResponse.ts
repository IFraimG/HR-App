
export interface BackendVacancyResponse {
    id: number;
    company_id: number;
    created_by_user_id: number;
    title: string;
    city?: string;
    salary_info?: {
      type: 'gross' | 'net';
      from?: number;
      to?: number;
      from_amount?: number;
      to_amount?: number;
      currency: 'RUB' | 'EUR' | 'USD';
    };
    address_info?: {
      Address: boolean;
      Location: string;
    };
    work_experience_level?: string;
    description: string;
    skills?: string[];
    manager_name?: string;
    manager_email?: string;
    manager_phone?: string;
    employment_type?: string;
    languages?: Array<{
      language: string;
      level: string;
    }>;
    cover_letter_template?: string;
    test_data?: Record<string, any>;
    test_link?: string;
    test_id?: number;
    status: string;
    published_at?: string;
    views_count: number;
    applications_count: number;
    tests_completed_count: number;
    tests_passed_count: number;
    average_score?: number;
    created_at: string;
    updated_at?: string;
  }
  