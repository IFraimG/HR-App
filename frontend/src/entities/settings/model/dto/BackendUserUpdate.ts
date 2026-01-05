
export interface BackendUserUpdate {
  first_name?: string;
  last_name?: string;
  phone?: string;
  avatar_url?: string;
  hh_link?: string;
  settings?: Record<string, any>;
  country?: 'Россия' | 'Казахстан' | 'Беларусь';
  city?: string;
  github?: string;
  whatsapp?: string;
  notifications_enabled?: boolean;
}