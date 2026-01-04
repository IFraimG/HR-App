
 // Маппинг типа занятости
export const mapEmploymentType = (
  type: 'full_time' | 'part_time' | 'project' | 'volunteer' | 'internship'
): 'Полная занятость' | 'Частичная занятость' | 'Проектная работа' | 'Стажировка' => {
  const mapping = {
    full_time: 'Полная занятость' as const,
    part_time: 'Частичная занятость' as const,
    project: 'Проектная работа' as const,
    volunteer: 'Проектная работа' as const, // fallback
    internship: 'Стажировка' as const,
  };
  return mapping[type] || 'Полная занятость';
};