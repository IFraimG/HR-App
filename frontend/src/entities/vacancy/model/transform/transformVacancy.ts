import { 
  mapStatus,
  getSalaryInfo,
  formatSalary 
} from "@entities/vacancy"
import { BackendVacancyResponse } from "@shared/api";
import { Vacancy } from "@shared/lib";


// Преобразование вакансии из формата backend в формат frontend
export const transformVacancy = (backendVacancy: BackendVacancyResponse): Vacancy => {
    const salaryInfo = backendVacancy.salary_info
      ? getSalaryInfo(backendVacancy.salary_info)
      : undefined;
  console.log(backendVacancy)
    return {
      id: String(backendVacancy.id),
      title: backendVacancy.title,
      description: backendVacancy.description,
      descriptionHtml: backendVacancy.description, // Используем description как HTML для детальной страницы
      requirements: backendVacancy.skills || [],
      organizationId: String(backendVacancy.company_id),
      organizationName: undefined, // Будет загружено отдельно, если нужно
      salaryLabel: formatSalary(backendVacancy.salary_info),
      salaryInfo: salaryInfo || undefined,
      district: backendVacancy.address_info?.Location || backendVacancy.city || 'Не указано',
      isFavorite: false, // По умолчанию false, будет обновляться из отдельного API
      status: mapStatus(backendVacancy.status),
      createdAt: backendVacancy.created_at,
      updatedAt: backendVacancy.updated_at || backendVacancy.created_at,
      experience: backendVacancy.work_experience_level,
      employmentType: backendVacancy.employment_type,
      keySkills: backendVacancy.skills || [],
      location: backendVacancy.city ? {
        city: backendVacancy.city,
        address: backendVacancy.address_info?.Location,
      } : undefined,
      publicationDate: backendVacancy.published_at,
      test_id: backendVacancy.test_id,
      test_data: backendVacancy.test_data,
    };
  };
  