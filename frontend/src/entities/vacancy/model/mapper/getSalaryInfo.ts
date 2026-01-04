import { BackendVacancyResponse } from "@entities/vacancy";

export const getSalaryInfo = (salaryInfo?: BackendVacancyResponse['salary_info']) => {
    if (!salaryInfo) {
      return null;
    }
  
    const from = salaryInfo.from ?? salaryInfo.from_amount ?? 0;
    const to = salaryInfo.to ?? salaryInfo.to_amount ?? 0;
    const currency = salaryInfo.currency;
    const type = salaryInfo.type;
  
    return {
      from,
      to,
      currency,
      type,
    };
};