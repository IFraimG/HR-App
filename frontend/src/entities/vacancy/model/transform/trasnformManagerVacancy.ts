import { ManagerVacancy, mapManagerStatus } from "@entities/vacancy"
import { BackendVacancyResponse } from "@shared/api";

// Преобразование вакансии из формата backend в формат ManagerVacancy
export const transformManagerVacancy = (backendVacancy: BackendVacancyResponse): ManagerVacancy => {
  // Генерируем ссылку на тест, если она есть, иначе создаем на основе ID
  const getTestLink = () => {
    if (backendVacancy.test_link) {
      return backendVacancy.test_link;
    }
    // Генерируем корректную ссылку на тест на основе текущего домена
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
    return `${baseUrl}/candidate/tests/${backendVacancy.id}`;
  };
  const testLink = getTestLink();
  
  // Для expiresAt используем published_at + 30 дней, или updated_at + 30 дней, или created_at + 30 дней
  const baseDate = backendVacancy.published_at 
    ? new Date(backendVacancy.published_at)
    : backendVacancy.updated_at 
    ? new Date(backendVacancy.updated_at)
    : new Date(backendVacancy.created_at);
  
  const expiresAt = new Date(baseDate);
  expiresAt.setDate(expiresAt.getDate() + 30); // Добавляем 30 дней

  return {
    id: String(backendVacancy.id),
    title: backendVacancy.title,
    status: mapManagerStatus(backendVacancy.status),
    viewsCount: backendVacancy.views_count,
    responsesCount: backendVacancy.applications_count,
    expiresAt: expiresAt.toISOString(),
    publicationDate: backendVacancy.published_at,
    testLink,
  };
};