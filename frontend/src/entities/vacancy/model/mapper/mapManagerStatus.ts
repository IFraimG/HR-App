import { ManagerVacancyStatus } from "@entities/vacancy"

// Преобразование статуса backend в статус менеджера
export const mapManagerStatus = (status: string): ManagerVacancyStatus => {
    if (status === 'Активно') return 'active';
    if (status === 'В архиве') return 'archived';
    return 'closed';
};