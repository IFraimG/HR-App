import { BackendVacancyResponse } from "@entities/vacancy"

// Преобразование зарплаты в строку
export const formatSalary = (salaryInfo?: BackendVacancyResponse['salary_info']): string => {
    if (!salaryInfo) {
      return 'Не указано';
    }
  
    // Поддержка обоих вариантов: from/to и from_amount/to_amount
    const from = salaryInfo.from ?? salaryInfo.from_amount ?? 0;
    const to = salaryInfo.to ?? salaryInfo.to_amount ?? 0;
    const currency = salaryInfo.currency;
    const currencySymbol = currency === 'RUB' ? '₽' : currency === 'USD' ? '$' : '€';
    
    if (from > 0 && to > 0 && from !== to) {
      return `${from.toLocaleString('ru-RU')}–${to.toLocaleString('ru-RU')} ${currencySymbol}`;
    } else if (from > 0 && to > 0 && from === to) {
      return `${from.toLocaleString('ru-RU')} ${currencySymbol}`;
    } else if (from > 0) {
      return `от ${from.toLocaleString('ru-RU')} ${currencySymbol}`;
    } else if (to > 0) {
      return `до ${to.toLocaleString('ru-RU')} ${currencySymbol}`;
    }
    
    return 'Не указано';
  };