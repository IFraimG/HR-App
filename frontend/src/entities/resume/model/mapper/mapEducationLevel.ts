
// Маппинг уровня образования
export const mapEducationLevel = (level: string | null): string => {
    if (!level) return '';
    const map: Record<string, string> = {
      'Среднее': 'secondary',
      'Среднее специальное': 'vocational',
      'Бакалавр': 'bachelor',
      'Магистр': 'master',
      'Кандидат наук': 'phd',
    };
    return map[level] || level.toLowerCase();
  }
  