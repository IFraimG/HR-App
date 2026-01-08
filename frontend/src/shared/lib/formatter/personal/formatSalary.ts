

export const formatSalary = (salary: { mode: string; from?: number; to?: number; currency: string }) => {
    if (!salary.from && !salary.to) return 'Не указано';
    
    const mode = salary.mode === 'gross' ? 'до вычета налогов' : 'на руки';
    const range = salary.from && salary.to 
      ? `${salary.from.toLocaleString('ru-RU')} - ${salary.to.toLocaleString('ru-RU')}`
      : salary.from 
      ? `от ${salary.from.toLocaleString('ru-RU')}`
      : `до ${salary.to!.toLocaleString('ru-RU')}`;
    
    return `${range} ${salary.currency} (${mode})`;
}