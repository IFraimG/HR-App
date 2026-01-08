import { ResumeLanguageProficiency } from "@entities/resume";
import { generateYearOptions } from "./generateYearOptions";

// Predefined skills list
export const AVAILABLE_SKILLS = [
    'React',
    'TypeScript',
    'JavaScript',
    'Node.js',
    'Python',
    'Java',
    'PostgreSQL',
    'MongoDB',
    'Docker',
    'AWS',
    'Git',
    'Agile',
    'Scrum',
    'Product Management',
    'UI/UX Design',
    'Next.js',
    'Vue.js',
    'Angular',
    'Redux',
    'Tailwind CSS',
    'REST API',
    'GraphQL',
    'Microservices',
    'CI/CD',
    'Linux',
  ];
  
  // Employment type options
export const EMPLOYMENT_TYPE_OPTIONS = [
    { value: 'full-time', label: 'Полная занятость' },
    { value: 'part-time', label: 'Частичная занятость' },
    { value: 'project', label: 'Проектная работа' },
    { value: 'internship', label: 'Стажировка' },
  ];
  
  // Currency options
export const CURRENCY_OPTIONS = [
    { value: 'RUB', label: 'RUB' },
    { value: 'USD', label: 'USD' },
    { value: 'EUR', label: 'EUR' },
  ];
  
  // Citizenship options
export const CITIZENSHIP_OPTIONS = [
    { value: 'Российская Федерация', label: 'Российская Федерация' },
    { value: 'Республика Беларусь', label: 'Республика Беларусь' },
    { value: 'Республика Казахстан', label: 'Республика Казахстан' },
    { value: 'Республика Армения', label: 'Республика Армения' },
    { value: 'Республика Азербайджан', label: 'Республика Азербайджан' },
    { value: 'Грузия', label: 'Грузия' },
  ];
  
  // Education level options
export const EDUCATION_LEVEL_OPTIONS = [
    { value: 'secondary', label: 'Среднее' },
    { value: 'vocational', label: 'Среднее специальное' },
    { value: 'bachelor', label: 'Бакалавр' },
    { value: 'master', label: 'Магистр' },
    { value: 'phd', label: 'Кандидат наук' },
  ];
  
  
  
export const YEAR_OPTIONS = generateYearOptions();
  
  // Language proficiency options
export const PROFICIENCY_OPTIONS: { value: ResumeLanguageProficiency; label: string }[] = [
    { value: 'basic', label: 'Начальный' },
    { value: 'intermediate', label: 'Средний' },
    { value: 'advanced', label: 'Продвинутый' },
]