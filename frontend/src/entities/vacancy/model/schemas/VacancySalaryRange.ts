
export type VacancyCompensationMode = 'gross' | 'net';
export type VacancyCurrency = 'RUB' | 'USD' | 'EUR';

export interface VacancySalaryRange {
  mode: VacancyCompensationMode;
  from?: number;
  to?: number;
  currency: VacancyCurrency;
}
