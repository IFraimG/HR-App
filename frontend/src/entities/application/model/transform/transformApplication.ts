import { Application, ApplicationStatus, BackendApplicationResponse, mapVacancyStatus } from "@entities/application";
import { fetchVacancyDetails } from "@entities/vacancy";


// Transform backend application to frontend format
export const transformApplication = async (backendApp: BackendApplicationResponse): Promise<Application> => {
    // Fetch vacancy details if not included in response
    let vacancy;
    if (backendApp.vacancy) {
      vacancy = {
        id: String(backendApp.vacancy.id),
        title: backendApp.vacancy.title,
        description: backendApp.vacancy.description,
        requirements: backendApp.vacancy.skills || [],
        organizationId: '',
        organizationName: undefined,
        salaryLabel: backendApp.vacancy.salary_info
          ? `${backendApp.vacancy.salary_info.from || ''}–${backendApp.vacancy.salary_info.to || ''} ${backendApp.vacancy.salary_info.currency === 'RUB' ? '₽' : backendApp.vacancy.salary_info.currency === 'USD' ? '$' : '€'}`
          : 'Не указано',
        district: backendApp.vacancy.city || 'Не указано',
        isFavorite: false,
        status: mapVacancyStatus(backendApp.vacancy.status),
        createdAt: backendApp.vacancy.created_at,
        updatedAt: backendApp.vacancy.updated_at || backendApp.vacancy.created_at,
      };
    } else {
      // Fetch vacancy details separately
      const vacancyDetails = await fetchVacancyDetails(String(backendApp.vacancy_id));
      vacancy = vacancyDetails;
    }
  
    // Map backend status to frontend status
    const statusMap: Record<string, ApplicationStatus> = {
      'applied': 'pending',
      'rejected': 'rejected',
      'interview': 'invitation',
      'offer': 'invitation',
      'hired': 'archived',
    };
  
    return {
      id: String(backendApp.id),
      vacancyId: String(backendApp.vacancy_id),
      vacancy,
      status: statusMap[backendApp.status] || 'pending',
      appliedAt: backendApp.applied_at,
      resumeId: String(backendApp.resume_id),
    };
}