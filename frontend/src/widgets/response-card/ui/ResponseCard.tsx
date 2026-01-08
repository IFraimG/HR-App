import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@shared/ui/Card';
import { Button } from '@shared/ui/Button';
// import { IconButton } from '@shared/ui/IconButton';
import type { Application } from '@entities/application';

interface ResponseCardProps {
  application: Application;
  onArchive: (applicationId: string) => void;
  onDecline: (applicationId: string) => void;
  onAccept: (applicationId: string) => void;
  isUpdating?: boolean;
}

const statusLabels: Record<Application['status'], string> = {
  pending: 'На рассмотрении',
  invitation: 'Приглашение',
  rejected: 'Отказ',
  archived: 'В архиве',
  accepted: 'Принято',
};

const statusColors: Record<Application['status'], string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  invitation: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  archived: 'bg-gray-100 text-gray-800',
  accepted: 'bg-blue-100 text-blue-800',
};

export const ResponseCard = ({
  application,
  onArchive,
  onDecline,
  onAccept,
  isUpdating = false,
}: ResponseCardProps) => {
  const navigate = useNavigate();
  const { vacancy } = application;

  const handleViewVacancy = () => {
    navigate(`/candidate/vacancies/${vacancy.id}`);
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[application.status]}`}
              >
                {statusLabels[application.status]}
              </span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">{vacancy.title}</h3>
            <div className="space-y-1 mb-4">
              <p className="text-lg font-medium text-gray-900">{vacancy.salaryLabel}</p>
              <p className="text-sm text-gray-600">{vacancy.organizationName}</p>
              <p className="text-sm text-gray-500">{vacancy.district}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          <Button
            onClick={handleViewVacancy}
            variant="outline"
            size="sm"
            className="bg-color-1 hover:bg-color-1/90 text-white border-color-1"
          >
            Смотреть вакансию
          </Button>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-200">
          {application.status !== 'archived' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onArchive(application.id)}
              disabled={isUpdating}
            >
              В архив
            </Button>
          )}

          {application.status === 'invitation' && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onDecline(application.id)}
                disabled={isUpdating}
                className="text-red-600 hover:text-red-700 border-red-300 hover:border-red-400"
              >
                Отказаться
              </Button>
              <Button
                size="sm"
                onClick={() => onAccept(application.id)}
                disabled={isUpdating}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                Принять приглашение
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

