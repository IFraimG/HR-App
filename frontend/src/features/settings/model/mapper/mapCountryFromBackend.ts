

// Маппинг страны из бэкенда в фронтенд
export const mapCountryFromBackend = (country: string | null): string => {
    if (!country) return '';
    const map: Record<string, string> = {
      'Россия': 'ru',
      'Казахстан': 'kz',
      'Беларусь': 'by',
    };
    return map[country] || '';
}