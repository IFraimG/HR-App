export interface User {
    id: string;
    email: string;
    name: string;
    role: 'candidate' | 'hiring_manager';
    createdAt: string;
    updatedAt: string;
  }
  