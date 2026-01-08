
export const formatEducationLevel = (level: string) => {
    const levels: Record<string, string> = {
      'secondary': 'Среднее',
      'vocational': 'Среднее специальное',
      'bachelor': 'Бакалавр',
      'master': 'Магистр',
      'phd': 'Кандидат наук',
    };
    return levels[level] || level;
}  