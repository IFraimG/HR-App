

// Типы для ответа бэкенда
export interface BackendUserResponse {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    role: string;
    avatar_url: string | null;
    phone: string | null;
    country: 'Россия' | 'Казахстан' | 'Беларусь' | null;
    city: string | null;
    github: string | null;
    whatsapp: string | null;
    notifications_enabled: boolean | null;
    hh_link: string | null;
    company_id: number | null;
    last_login_at: string | null;
    created_at: string;
    updated_at: string | null;
    resume_id: number | null;
    settings: Record<string, any> | null;
}