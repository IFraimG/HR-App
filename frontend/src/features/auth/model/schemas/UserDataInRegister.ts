
export interface UserDataInRegister {
    email: string;
    first_name: string;
    last_name: string;
    password: string;
    role: 'candidate' | 'hr_manager' | 'admin';
    phone?: string;
    company_id?: number;
    hh_link?: string;
    country?: 'Россия' | 'Казахстан' | 'Беларусь';
    city?: string;
    github?: string;
    whatsapp?: string;
    accept_terms: boolean;
}