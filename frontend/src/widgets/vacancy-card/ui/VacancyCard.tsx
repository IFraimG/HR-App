import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@shared/ui/Card';
import { Button } from '@shared/ui/Button';
import { IconButton } from '@shared/ui/IconButton';
import type { Vacancy } from '@entities/vacancy';

interface VacancyCardProps {
  vacancy: Vacancy;
  onToggleFavorite: (vacancyId: string) => void;
  isTogglingFavorite?: boolean;
}

export const VacancyCard = ({
  vacancy,
  onToggleFavorite,
  isTogglingFavorite = false,
}: VacancyCardProps) => {
  const navigate = useNavigate();

  const handleViewVacancy = () => {
    navigate(`/candidate/vacancies/${vacancy.id}`);
  };

  const handleLikeClick = () => {
    onToggleFavorite(vacancy.id);
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-2">
              <h3 className="text-xl font-semibold text-gray-900 mb-2 pr-2">
                {vacancy.title}
              </h3>
              {/* <IconButton
                variant="ghost"
                size="md"
                onClick={handleLikeClick}
                disabled={isTogglingFavorite}
                aria-label={vacancy.isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'}
                className="flex-shrink-0"
              >
                {vacancy.isFavorite ? (
                  <svg
                    className="w-6 h-6 text-color-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      fillRule="evenodd"
                      d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                      clipRule="evenodd"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-6 h-6 text-gray-400 hover:text-color-5 transition-colors"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                    />
                  </svg>
                )}
              </IconButton> */}
            </div>

            <div className="space-y-2 mb-4">
              <p className="text-lg font-medium text-gray-900">{vacancy.salaryLabel}</p>
              <p className="text-sm text-gray-600">{vacancy.organizationName}</p>
              <p className="text-sm text-gray-500">{vacancy.district}</p>
            </div>

            <Button
              onClick={handleViewVacancy}
              className="bg-color-1 hover:bg-color-1/90 text-white"
              size="sm"
            >
              Смотреть вакансию
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

