


// Маппинг типа занятости
export const mapEmploymentType = (type: string | null): string => {
    if (!type) return '';
    const map: Record<string, string> = {
      'Полная занятость': 'full-time',
      'Частичная занятость': 'part-time',
      'Проектная работа': 'contract',
      'Стажировка': 'internship',
    };
    return map[type] || type.toLowerCase();
}