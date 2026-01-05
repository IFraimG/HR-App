import { ManagerVacancyStatus } from "@entities/vacancy";

// Маппинг статуса фронтенда в статус бэкенда
export const mapStatusToBackend = (status: ManagerVacancyStatus): string => {
    const mapping = {
      active: 'Активно',
      archived: 'В архиве',
      closed: 'Закрыта',
    };
    return mapping[status];
}