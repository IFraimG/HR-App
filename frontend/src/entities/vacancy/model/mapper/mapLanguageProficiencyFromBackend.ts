import { VacancyLanguageProficiency } from "@entities/vacancy"

// Обратный маппинг уровня языка из бэкенда во фронтенд
export const mapLanguageProficiencyFromBackend = (
    level: string
  ): VacancyLanguageProficiency => {
    const mapping: Record<string, VacancyLanguageProficiency> = {
      'начальный': 'basic',
      'средний': 'intermediate',
      'продвинутый': 'advanced',
    };
    
    return mapping[level] || 'intermediate';
};