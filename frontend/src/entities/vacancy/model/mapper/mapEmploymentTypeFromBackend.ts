import { VacancyEmploymentType } from "@entities/vacancy"

// Обратный маппинг типа занятости из бэкенда во фронтенд
export const mapEmploymentTypeFromBackend = (
    type?: string
  ): VacancyEmploymentType => {
    if (!type) return 'full_time';
    
    const mapping: Record<string, VacancyEmploymentType> = {
      'Полная занятость': 'full_time',
      'Частичная занятость': 'part_time',
      'Проектная работа': 'project',
      'Стажировка': 'internship',
    };
    
    return mapping[type] || 'full_time';
}