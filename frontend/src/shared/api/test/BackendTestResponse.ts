

// Backend test response structure
export interface BackendTestResponse {
    id: number;
    vacancy_id?: number;
    created_by_user_id: number;
    title: string;
    description?: string;
    questions: Array<{
      id: string;
      title: string;
      type: 'single_choice' | 'boolean' | 'multiple_choice' | 'text' | 'number';
      options?: string[];
      correct_answers?: string[];
      score: number;
      max_length?: number;
      expectation?: string
    }>;
    time_limit_minutes?: number;
    is_active: boolean;
    passing_score?: number;
    expires_at?: string;
    max_applications?: number;
    created_at: string;
    updated_at?: string;
  }
  
  