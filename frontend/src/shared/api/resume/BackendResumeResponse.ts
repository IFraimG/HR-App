
// Типы для ответа бэкенда
export interface BackendResumeResponse {
    id: number;
    user_id: number;
    position: string | null;
    salary_info: {
      type: 'gross' | 'net';
      from: number;
      to: number;
      currency: 'RUB' | 'EUR' | 'USD';
    } | null;
    employment_type: string | null;
    phone: string | null;
    email: string | null;
    about_me: string | null;
    citizenship: string | null;
    education_level: string | null;
    education_institution: string | null;
    education_specialization: string | null;
    education_year: number | null;
    skills: string[] | null;
    languages: Array<{
      language: string;
      level: 'начальный' | 'средний' | 'продвинутый';
    }> | null;
    work_experience: Array<{
      // Бэкенд возвращает данные с английскими именами полей
      organization?: string;
      position?: string;
      city?: string;
      start_date?: string;
      is_current?: boolean;
      end_date?: string;
      description?: string;
    }> | null;
    created_at: string;
    updated_at: string | null;

    // ????
    resume_id: string
  }
  