import type { Vacancy } from '@entities/vacancy';

export type ApplicationStatus = 'pending' | 'invitation' | 'rejected' | 'archived' | 'accepted';

export interface Application {
  id: string;
  vacancyId: string;
  vacancy: Vacancy;
  status: ApplicationStatus;
  appliedAt: string; // ISO date string
  resumeId?: string;
}

