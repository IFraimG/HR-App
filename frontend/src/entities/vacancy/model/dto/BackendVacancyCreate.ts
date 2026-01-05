

// Типы для создания вакансии
export interface BackendVacancyCreate {
    title: string;
    city?: string;
    salary_info?: {
      type: 'gross' | 'net';
      from: number;
      to: number;
      currency: 'RUB' | 'EUR' | 'USD';
    };
    address_info?: {
      Address: boolean;
      Location: string;
    };
    work_experience_level?: 'нет опыта' | 'стажер' | 'от 1 года до 3 лет' | 'от 3 до 6 лет' | 'более 6 лет';
    description: string;
    skills?: string[];
    manager_name?: string;
    manager_email?: string;
    manager_phone?: string;
    employment_type?: 'Полная занятость' | 'Частичная занятость' | 'Проектная работа' | 'Стажировка';
    languages?: Array<{
      language: 'Русский' | 'Английский' | 'Немецкий' | 'Французский' | 'Испанский' | 'Китайский' | 'Японский';
      level: 'начальный' | 'средний' | 'продвинутый';
    }>;
    cover_letter_template?: string;
    test_data?: Record<string, any>;
    test_link?: string;
    test_id?: number;
    status?: 'Активно' | 'В архиве' | 'Закрыта';
    published_at?: string;
  }

// Тип для обновления вакансии (все поля опциональны)
export type BackendVacancyUpdate = Partial<BackendVacancyCreate>;
