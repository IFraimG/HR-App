import { apiClient } from '@shared/config/api';
import type { Application, ApplicationStatus } from '../types';
import { fetchVacancyDetails } from '@entities/vacancy/api/vacanciesApi';

// Backend application response structure
interface BackendApplicationResponse {
  id: number;
  vacancy_id: number;
  user_id: number;
  resume_id: number;
  status: string;
  cover_letter?: string;
  applied_at: string;
  test_passed?: boolean;
  test_score?: number;
  test_answers?: any;
  experience_months?: number;
  matched_skills?: string[];
  vacancy?: {
    id: number;
    title: string;
    city?: string;
    salary_info?: {
      type: 'gross' | 'net';
      from?: number;
      to?: number;
      currency: 'RUB' | 'EUR' | 'USD';
    };
    description: string;
    skills?: string[];
    status: string;
    created_at: string;
    updated_at?: string;
  };
}

// Map backend vacancy status to frontend status
const mapVacancyStatus = (status: string): 'draft' | 'published' | 'closed' => {
  if (status === 'Активно') return 'published';
  if (status === 'Закрыта') return 'closed';
  return 'draft';
};

// Transform backend application to frontend format
const transformApplication = async (backendApp: BackendApplicationResponse): Promise<Application> => {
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
};

// Map frontend status to backend status
const mapStatusToBackend = (status: ApplicationStatus): string => {
  const statusMap: Record<ApplicationStatus, string> = {
    'pending': 'applied',
    'rejected': 'rejected',
    'invitation': 'interview',
    'archived': 'hired',
    'accepted': 'offer',
  };
  return statusMap[status] || 'applied';
};

export const getApplications = async (): Promise<Application[]> => {
  const { data } = await apiClient.get<BackendApplicationResponse[]>('/applications/me');
  
  // Transform all applications
  const transformedApplications = await Promise.all(
    data.map(transformApplication)
  );
  
  return transformedApplications;
};

export const createApplication = async (
  vacancyId: number,
  coverLetter?: string,
  testId?: number
): Promise<BackendApplicationResponse> => {
  const { data } = await apiClient.post<BackendApplicationResponse>('/applications', {
    vacancy_id: vacancyId,
    cover_letter: coverLetter,
    test_id: testId,
  });
  return data;
};

export const updateApplicationStatus = async (
  applicationId: string,
  status: ApplicationStatus
): Promise<Application> => {
  const backendStatus = mapStatusToBackend(status);
  const { data } = await apiClient.put<BackendApplicationResponse>(
    `/applications/${applicationId}`,
    { status: backendStatus }
  );
  
  return transformApplication(data);
};

