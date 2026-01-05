export type UserRole = 'candidate' | 'hr_manager' | 'admin';

export interface User {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    role: UserRole;
    phone?: string;
    avatar_url?: string;
    country?: string;
    city?: string;
    github?: string;
    whatsapp?: string;
    notifications_enabled?: boolean;
    hh_link?: string;
    company_id?: number;
    last_login_at?: string;
    created_at: string;
    updated_at?: string;
    resume_id?: number;
    settings?: Record<string, any>;
}