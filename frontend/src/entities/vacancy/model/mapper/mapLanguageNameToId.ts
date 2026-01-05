
// Обратный маппинг языка из названия в ID
export const mapLanguageNameToId = (languageName: string): string => {
    const mapping: Record<string, string> = {
      'Русский': 'lang-ru',
      'Английский': 'lang-en',
      'Немецкий': 'lang-de',
      'Французский': 'lang-fr',
      'Испанский': 'lang-es',
      'Китайский': 'lang-zh',
      'Японский': 'lang-jp',
    };
    
    return mapping[languageName] || 'lang-ru';
}