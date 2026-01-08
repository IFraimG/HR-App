
// Маппинг названия языка в languageId (упрощенная версия)
export const mapLanguageToId = (language: string): string => {
    const map: Record<string, string> = {
      'Русский': 'lang-ru',
      'Английский': 'lang-en',
      'Немецкий': 'lang-de',
      'Французский': 'lang-fr',
      'Испанский': 'lang-es',
      'Китайский': 'lang-zh',
      'Японский': 'lang-ja',
    };
    return map[language] || 'lang-ru';
};