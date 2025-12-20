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

// Helper function to get full name
export const getUserFullName = (user: User | null | undefined): string => {
  if (!user) return 'Пользователь';
  return `${user.first_name} ${user.last_name}`.trim() || user.email || 'Пользователь';
};

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

// Для обратной совместимости
export interface LegacyAuthResponse {
  user: User;
  token: string;
}

