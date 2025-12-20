export interface User {
  id: string;
  email: string;
  name: string;
  role: 'candidate' | 'hiring_manager';
  createdAt: string;
  updatedAt: string;
}

export interface Candidate extends User {
  role: 'candidate';
  resumes?: Resume[];
}

export interface HiringManager extends User {
  role: 'hiring_manager';
  organizationId?: string;
}

export interface Resume {
  id: string;
  candidateId: string;
  title: string;
  experience: string;
  skills: string[];
  createdAt: string;
  updatedAt: string;
}

