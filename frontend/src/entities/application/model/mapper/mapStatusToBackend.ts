import { ApplicationStatus } from "@entities/application";


// Map frontend status to backend status
export const mapStatusToBackend = (status: ApplicationStatus): string => {
    const statusMap: Record<ApplicationStatus, string> = {
      'pending': 'applied',
      'rejected': 'rejected',
      'invitation': 'interview',
      'archived': 'hired',
      'accepted': 'offer',
    };
    return statusMap[status] || 'applied';
}