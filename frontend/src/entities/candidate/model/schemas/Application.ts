
export interface Application {
    id: string;
    candidateId: string;
    vacancyId: string;
    status: 'pending' | 'reviewed' | 'accepted' | 'rejected';
    resumeId: string;
    createdAt: string;
    updatedAt: string;
}