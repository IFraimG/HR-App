
export const formatLanguageProficiency = (proficiency: string) => {
  const proficiencies: Record<string, string> = {
    'basic': 'Начальный',
    'intermediate': 'Средний',
    'advanced': 'Продвинутый',
  };
  return proficiencies[proficiency] || proficiency;
}