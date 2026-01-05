

// Маппинг страны из фронтенда в бэкенд
export const mapCountryToBackend = (country: string | undefined): 'Россия' | 'Казахстан' | 'Беларусь' | undefined => {
    if (!country) return undefined;
    const map: Record<string, 'Россия' | 'Казахстан' | 'Беларусь'> = {
      'ru': 'Россия',
      'kz': 'Казахстан',
      'by': 'Беларусь',
    };
    return map[country];
}