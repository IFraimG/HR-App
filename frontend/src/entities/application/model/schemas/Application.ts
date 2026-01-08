import { Vacancy } from "@shared/lib";

export type ApplicationStatus = 'pending' | 'invitation' | 'rejected' | 'archived' | 'accepted';

export interface Application {
  id: string;
  vacancyId: string;
  vacancy: Vacancy;
  status: ApplicationStatus;
  appliedAt: string; // ISO date string
  resumeId?: string;
}