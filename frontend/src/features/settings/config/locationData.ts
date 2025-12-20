// Country and city data structure
// This can be extended later with more countries and cities

export interface City {
  value: string;
  label: string;
  timezone: string;
}

export interface Country {
  value: string;
  label: string;
  cities: City[];
}

export const countries: Country[] = [
  {
    value: 'ru',
    label: 'Россия',
    cities: [
      { value: 'moscow', label: 'Москва', timezone: 'Europe/Moscow' },
      { value: 'spb', label: 'Санкт-Петербург', timezone: 'Europe/Moscow' },
      { value: 'ekb', label: 'Екатеринбург', timezone: 'Asia/Yekaterinburg' },
      { value: 'novosibirsk', label: 'Новосибирск', timezone: 'Asia/Novosibirsk' },
      { value: 'kazan', label: 'Казань', timezone: 'Europe/Moscow' },
      { value: 'nn', label: 'Нижний Новгород', timezone: 'Europe/Moscow' },
    ],
  },
  {
    value: 'kz',
    label: 'Казахстан',
    cities: [
      { value: 'almaty', label: 'Алматы', timezone: 'Asia/Almaty' },
      { value: 'astana', label: 'Астана', timezone: 'Asia/Astana' },
    ],
  },
  {
    value: 'by',
    label: 'Беларусь',
    cities: [
      { value: 'minsk', label: 'Минск', timezone: 'Europe/Minsk' },
    ],
  }
];

export const getCountryOptions = () => {
  return countries.map((country) => ({
    value: country.value,
    label: country.label,
  }));
};

export const getCityOptions = (countryValue?: string) => {
  if (!countryValue) {
    return [];
  }
  const country = countries.find((c) => c.value === countryValue);
  return country?.cities.map((city) => ({
    value: city.value,
    label: city.label,
  })) || [];
};

export const getCityTimezone = (countryValue?: string, cityValue?: string): string | undefined => {
  if (!countryValue || !cityValue) {
    return undefined;
  }
  const country = countries.find((c) => c.value === countryValue);
  const city = country?.cities.find((c) => c.value === cityValue);
  return city?.timezone;
};

