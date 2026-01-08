
// Маппинг уровня языка
export const mapLanguageProficiency = (
    proficiency: 'basic' | 'intermediate' | 'advanced'
  ): 'начальный' | 'средний' | 'продвинутый' => {
    const mapping = {
      basic: 'начальный' as const,
      intermediate: 'средний' as const,
      advanced: 'продвинутый' as const,
    };
    return mapping[proficiency];
  };
  