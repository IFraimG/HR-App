
export type JobSearchStatus = 'actively_looking' | 'considering_offers' | 'not_looking';

export interface CandidateProfileMini {
  id: string;
  fullName: string;
  telegram: string;
  avatarUrl?: string;
  jobSearchStatus: JobSearchStatus;
}




