
// Маппинг уровня языка из бэкенда в фронтенд
export const mapLanguageLevel = (level: string): 'basic' | 'intermediate' | 'advanced' => {
    if (level === 'начальный') return 'basic';
    if (level === 'средний') return 'intermediate';
    return 'advanced';
  };
  