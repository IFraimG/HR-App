export type ManagerVacancyStatus = 'active' | 'archived' | 'closed';

export interface ManagerVacancy {
    id: string;
    title: string;
    status: ManagerVacancyStatus;
    viewsCount: number;
    responsesCount: number;
    expiresAt: string;
    publicationDate?: string;
    testLink: string;
}