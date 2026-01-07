import { ResumeLanguageProficiency } from "@entities/resume"

// Predefined skills list
export const AVAILABLE_SKILLS = [
    'React', 'TypeScript', 'JavaScript', 'Node.js', 'Python', 'Java',
    'PostgreSQL', 'MongoDB', 'Docker', 'AWS', 'Git', 'Agile', 'Scrum',
    'Product Management', 'UI/UX Design', 'Next.js', 'Vue.js', 'Angular',
    'Redux', 'Tailwind CSS', 'REST API', 'GraphQL', 'Microservices', 'CI/CD', 'Linux',
]
  
export const EMPLOYMENT_TYPE_OPTIONS = [
    { value: 'full-time', label: 'Полная занятость' },
    { value: 'part-time', label: 'Частичная занятость' },
    { value: 'project', label: 'Проектная работа' },
    { value: 'internship', label: 'Стажировка' },
]
  
export const CURRENCY_OPTIONS = [
    { value: 'RUB', label: 'RUB' },
    { value: 'USD', label: 'USD' },
    { value: 'EUR', label: 'EUR' },
]
  
export const CITIZENSHIP_OPTIONS = [
    { value: 'Российская Федерация', label: 'Российская Федерация' },
    { value: 'Республика Беларусь', label: 'Республика Беларусь' },
    { value: 'Республика Казахстан', label: 'Республика Казахстан' },
]
  
export const EDUCATION_LEVEL_OPTIONS = [
    { value: 'secondary', label: 'Среднее' },
    { value: 'vocational', label: 'Среднее специальное' },
    { value: 'bachelor', label: 'Бакалавр' },
    { value: 'master', label: 'Магистр' },
    { value: 'phd', label: 'Кандидат наук' },
]

export const PROFICIENCY_OPTIONS: { value: ResumeLanguageProficiency; label: string }[] = [
    { value: 'basic', label: 'Начальный' },
    { value: 'intermediate', label: 'Средний' },
    { value: 'advanced', label: 'Продвинутый' },
]