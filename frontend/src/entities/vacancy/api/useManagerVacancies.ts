import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { apiClient } from '@shared/config/api';
// TODO: Implement real API endpoints for these functions:
// - duplicateManagerVacancy
// - fetchVacancySummary  
// - closeManagerVacancy

// Stub implementations until real API is available
const duplicateManagerVacancy = async (vacancyId: string): Promise<any> => {
  throw new Error('duplicateManagerVacancy not implemented');
};

const fetchVacancySummary = async (vacancyId: string): Promise<any> => {
  throw new Error('fetchVacancySummary not implemented');
};

// Backend application response structure for ranked candidates
interface BackendApplicationResponse {
  id: number;
  vacancy_id: number;
  user_id: number;
  resume_id: number;
  cover_letter?: string | null;
  applied_at: string;
  status: string;
  test_id?: number | null;
  test_passed: boolean;
  test_score?: number | null;
  test_answers?: any;
  score?: number | null; // ML score
  reason?: string | null; // ML reason
  experience_months?: number | null;
  matched_skills?: string[] | null;
  archived: boolean;
  created_at: string;
  updated_at?: string | null;
  // Extended fields that might be included by backend
  candidate?: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
  };
  resume?: {
    id: number;
    position?: string | null;
    date_of_birth?: string | null;
  };
}

// Calculate age from date of birth
const calculateAge = (dateOfBirth: string | null | undefined): number | null => {
  if (!dateOfBirth) return null;
  try {
    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  } catch {
    return null;
  }
};

// Calculate total test score from test answers
const calculateTotalTestScore = (testAnswers: any[] | null | undefined): number | null => {
  if (!testAnswers || !Array.isArray(testAnswers)) return null;
  return testAnswers.reduce((total, answer) => {
    return total + (answer.score || 0);
  }, 0);
};

// Transform backend application to RankedCandidate
const transformApplicationToRankedCandidate = (app: BackendApplicationResponse): RankedCandidate => {
  // Get candidate name
  const fullName = app.candidate
    ? `${app.candidate.first_name} ${app.candidate.last_name}`.trim()
    : `Кандидат #${app.user_id}`;

  // Get age
  const age = app.resume?.date_of_birth
    ? calculateAge(app.resume.date_of_birth)
    : null;

  // Store experience months from API response for proper formatting
  const experienceMonths = app.experience_months !== null && app.experience_months !== undefined
    ? app.experience_months
    : null;
  
  // Calculate experience years from months (for filtering and level determination)
  const experienceYears = experienceMonths !== null
    ? Math.round((experienceMonths / 12) * 10) / 10 // Round to 1 decimal place
    : null;

  // Determine level based on experience
  const level = experienceYears === null
    ? 'Не указано'
    : experienceYears < 1
    ? 'Junior'
    : experienceYears < 3
    ? 'Middle'
    : 'Senior';

  // Calculate overall score (ML score as percentage, or 0 if not available)
  // ML model may return score as decimal (0-1) or percentage (0-100)
  const overallScore = app.score !== null && app.score !== undefined
    ? app.score > 1 
      ? Math.round(app.score) // Already a percentage
      : Math.round(app.score * 100) // Convert decimal to percentage
    : 0;

  // Calculate match score (based on matched skills percentage)
  // Since we don't have total vacancy skills count, we use a reasonable max (20 skills)
  // This prevents inflated percentages while still showing meaningful match
  const matchScore = app.matched_skills && app.matched_skills.length > 0
    ? Math.min(100, Math.round((app.matched_skills.length / 20) * 100)) // Using 20 as reasonable max
    : 0; // Show 0% if no matched skills instead of duplicating overallScore

  // Calculate test score
  let testScore: { earned: number; total: number } | null = null;
  if (app.test_score !== null && app.test_score !== undefined) {
    // If test_score is provided, use it
    // We need total score - for now, estimate based on test_answers or use test_score as earned
    const totalScore = calculateTotalTestScore(app.test_answers) || app.test_score * 2; // Estimate
    testScore = {
      earned: Math.round(app.test_score),
      total: Math.round(totalScore),
    };
  } else if (app.test_answers && Array.isArray(app.test_answers)) {
    const earned = calculateTotalTestScore(app.test_answers);
    if (earned !== null) {
      testScore = {
        earned: Math.round(earned),
        total: Math.round(earned * 1.2), // Estimate total as 20% more than earned
      };
    }
  }

  return {
    id: String(app.id), // Use application ID for operations
    fullName,
    age,
    level,
    experienceYears,
    experienceMonths,
    overallScore,
    matchScore,
    testScore,
    coverLetter: app.cover_letter || null,
    reason: app.reason || null,
    isFavorite: false, // Default to false, can be managed separately
    resumeId: app.resume_id,
    status: app.status || 'applied',
    archived: app.archived || false,
  };
};

const fetchRankedCandidates = async (vacancyId: string): Promise<RankedCandidate[]> => {
  if (!vacancyId || vacancyId.trim() === '') {
    throw new Error('Vacancy ID is required');
  }
  try {
    const response = await apiClient.get<BackendApplicationResponse[]>(
      `/applications/vacancy/${vacancyId}`
    );
    if (!response || !response.data) {
      return [];
    }
    if (!Array.isArray(response.data)) {
      return [];
    }
    return response.data.map(transformApplicationToRankedCandidate);
  } catch (error: any) {
    // If it's a 404 or empty result, return empty array instead of throwing
    if (error.response?.status === 404) {
      return [];
    }
    throw error;
  }
};

const inviteCandidate = async (vacancyId: string, applicationId: string): Promise<any> => {
  const response = await apiClient.put(`/applications/${applicationId}`, {
    status: 'interview',
  });
  return response.data;
};

const rejectCandidate = async (vacancyId: string, applicationId: string): Promise<any> => {
  const response = await apiClient.put(`/applications/${applicationId}`, {
    status: 'rejected',
  });
  return response.data;
};

const archiveCandidate = async (vacancyId: string, applicationId: string): Promise<any> => {
  const response = await apiClient.put(`/applications/${applicationId}`, {
    archived: true,
  });
  return response.data;
};

const closeManagerVacancy = async (vacancyId: string): Promise<any> => {
  throw new Error('closeManagerVacancy not implemented');
};
import { fetchManagerVacancies, fetchManagerVacancyForm, updateManagerVacancy, archiveManagerVacancy, restoreManagerVacancy } from './vacanciesApi';
import type {
  CreateVacancyPayload,
  ManagerVacancy,
  ManagerVacancyStatus,
  RankedCandidate,
  VacancySummary,
} from '../model/types';

export const managerVacancyKeys = {
  all: ['manager-vacancies'] as const,
  list: (status: ManagerVacancyStatus) =>
    [...managerVacancyKeys.all, 'list', status] as const,
  detail: (vacancyId: string) =>
    [...managerVacancyKeys.all, 'detail', vacancyId] as const,
};

export const useManagerVacancies = (status: ManagerVacancyStatus) => {
  return useQuery<ManagerVacancy[]>({
    queryKey: managerVacancyKeys.list(status),
    queryFn: () => fetchManagerVacancies(status),
    staleTime: 5 * 60 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const useArchiveManagerVacancy = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: archiveManagerVacancy,
    onMutate: async (vacancyId: string) => {
      await queryClient.cancelQueries({ queryKey: managerVacancyKeys.list('active') });
      await queryClient.cancelQueries({ queryKey: managerVacancyKeys.list('archived') });

      const previousActive = queryClient.getQueryData<ManagerVacancy[]>(
        managerVacancyKeys.list('active')
      );
      const previousArchived = queryClient.getQueryData<ManagerVacancy[]>(
        managerVacancyKeys.list('archived')
      );

      queryClient.setQueryData<ManagerVacancy[]>(
        managerVacancyKeys.list('active'),
        (old) => old?.filter((vacancy) => vacancy.id !== vacancyId) ?? []
      );

      const archivedVacancy = previousActive?.find((vacancy) => vacancy.id === vacancyId);
      if (archivedVacancy) {
        queryClient.setQueryData<ManagerVacancy[]>(
          managerVacancyKeys.list('archived'),
          (old) => [{ ...archivedVacancy, status: 'archived' }, ...(old ?? [])]
        );
      }

      return { previousActive, previousArchived };
    },
    onError: (_error, _vars, context) => {
      if (context?.previousActive) {
        queryClient.setQueryData(managerVacancyKeys.list('active'), context.previousActive);
      }
      if (context?.previousArchived) {
        queryClient.setQueryData(managerVacancyKeys.list('archived'), context.previousArchived);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: managerVacancyKeys.list('active') });
      queryClient.invalidateQueries({ queryKey: managerVacancyKeys.list('archived') });
    },
  });
};

export const useRestoreManagerVacancy = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: restoreManagerVacancy,
    onMutate: async (vacancyId: string) => {
      await queryClient.cancelQueries({ queryKey: managerVacancyKeys.list('active') });
      await queryClient.cancelQueries({ queryKey: managerVacancyKeys.list('archived') });

      const previousActive = queryClient.getQueryData<ManagerVacancy[]>(
        managerVacancyKeys.list('active')
      );
      const previousArchived = queryClient.getQueryData<ManagerVacancy[]>(
        managerVacancyKeys.list('archived')
      );

      queryClient.setQueryData<ManagerVacancy[]>(
        managerVacancyKeys.list('archived'),
        (old) => old?.filter((vacancy) => vacancy.id !== vacancyId) ?? []
      );

      const restoredVacancy = previousArchived?.find((vacancy) => vacancy.id === vacancyId);
      if (restoredVacancy) {
        queryClient.setQueryData<ManagerVacancy[]>(
          managerVacancyKeys.list('active'),
          (old) => [{ ...restoredVacancy, status: 'active' }, ...(old ?? [])]
        );
      }

      return { previousActive, previousArchived };
    },
    onError: (_error, _vars, context) => {
      if (context?.previousActive) {
        queryClient.setQueryData(managerVacancyKeys.list('active'), context.previousActive);
      }
      if (context?.previousArchived) {
        queryClient.setQueryData(managerVacancyKeys.list('archived'), context.previousArchived);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: managerVacancyKeys.list('active') });
      queryClient.invalidateQueries({ queryKey: managerVacancyKeys.list('archived') });
    },
  });
};

export const useDuplicateManagerVacancy = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: duplicateManagerVacancy,
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: managerVacancyKeys.list('active') });

      const previousActive = queryClient.getQueryData<ManagerVacancy[]>(
        managerVacancyKeys.list('active')
      );

      return { previousActive };
    },
    onSuccess: (newVacancy) => {
      queryClient.setQueryData<ManagerVacancy[]>(
        managerVacancyKeys.list('active'),
        (old) => (old ? [newVacancy, ...old] : [newVacancy])
      );
    },
    onError: (_error, _vars, context) => {
      if (context?.previousActive) {
        queryClient.setQueryData(managerVacancyKeys.list('active'), context.previousActive);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: managerVacancyKeys.list('active') });
    },
  });
};

export const useManagerVacancyForm = (vacancyId?: string) => {
  return useQuery<CreateVacancyPayload>({
    queryKey: managerVacancyKeys.detail(vacancyId ?? 'new'),
    queryFn: () => fetchManagerVacancyForm(vacancyId as string),
    enabled: Boolean(vacancyId),
  });
};

export const useUpdateManagerVacancy = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      vacancyId,
      payload,
    }: {
      vacancyId: string;
      payload: CreateVacancyPayload;
    }) => updateManagerVacancy(vacancyId, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: managerVacancyKeys.detail(variables.vacancyId),
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: managerVacancyKeys.list('active') });
      queryClient.invalidateQueries({ queryKey: managerVacancyKeys.list('archived') });
    },
  });
};

export const useVacancySummary = (vacancyId: string) => {
  const isValidVacancyId = Boolean(vacancyId && vacancyId.trim() !== '');
  return useQuery<VacancySummary>({
    queryKey: [...managerVacancyKeys.detail(vacancyId || ''), 'summary'],
    queryFn: () => fetchVacancySummary(vacancyId),
    enabled: isValidVacancyId,
    staleTime: 2 * 60 * 1000,
  });
};

export const useRankedCandidates = (vacancyId: string) => {
  const safeVacancyId = vacancyId || '';
  const isValidVacancyId = Boolean(safeVacancyId && safeVacancyId.trim() !== '');
  return useQuery<RankedCandidate[]>({
    queryKey: [...managerVacancyKeys.detail(safeVacancyId), 'candidates'],
    queryFn: () => fetchRankedCandidates(safeVacancyId),
    enabled: isValidVacancyId,
    staleTime: 2 * 60 * 1000,
  });
};

export const useInviteCandidate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ vacancyId, candidateId }: { vacancyId: string; candidateId: string }) =>
      inviteCandidate(vacancyId, candidateId),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: [...managerVacancyKeys.detail(variables.vacancyId), 'candidates'],
      });
    },
  });
};

export const useRejectCandidate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ vacancyId, candidateId }: { vacancyId: string; candidateId: string }) =>
      rejectCandidate(vacancyId, candidateId),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: [...managerVacancyKeys.detail(variables.vacancyId), 'candidates'],
      });
    },
  });
};

export const useArchiveCandidate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ vacancyId, candidateId }: { vacancyId: string; candidateId: string }) =>
      archiveCandidate(vacancyId, candidateId),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: [...managerVacancyKeys.detail(variables.vacancyId), 'candidates'],
      });
    },
  });
};

export const useCloseManagerVacancy = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: closeManagerVacancy,
    onSuccess: (closedVacancy) => {
      if (closedVacancy) {
        queryClient.invalidateQueries({ queryKey: managerVacancyKeys.list('active') });
        queryClient.invalidateQueries({ queryKey: managerVacancyKeys.list('archived') });
        queryClient.invalidateQueries({
          queryKey: managerVacancyKeys.detail(closedVacancy.id),
        });
      }
    },
  });
};

