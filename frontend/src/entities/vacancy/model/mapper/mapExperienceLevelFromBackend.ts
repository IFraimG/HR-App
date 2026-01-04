import { VacancyExperienceLevel } from "@entities/vacancy"


// Обратный маппинг опыта работы из бэкенда во фронтенд
export const mapExperienceLevelFromBackend = (
  level?: string
): VacancyExperienceLevel => {
  if (!level) return 'one_three';
  
  const mapping: Record<string, VacancyExperienceLevel> = {
    'нет опыта': 'no_experience',
    'стажер': 'intern',
    'от 1 года до 3 лет': 'one_three',
    'от 3 до 6 лет': 'three_six',
    'более 6 лет': 'six_plus',
  };
  
  return mapping[level] || 'one_three';
};