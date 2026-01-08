
export const formatEmploymentType = (type: string) => {
    const types: Record<string, string> = {
      'full-time': 'Полная занятость',
      'part-time': 'Частичная занятость',
      'project': 'Проектная работа',
      'internship': 'Стажировка',
    };
    return types[type] || type;
}