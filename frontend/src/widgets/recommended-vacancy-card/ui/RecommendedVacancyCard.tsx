import { useNavigate } from 'react-router-dom';
import { Button } from '@shared/ui/Button';
import { IconButton } from '@shared/ui/IconButton';
import type { Vacancy } from '@entities/vacancy';

interface RecommendedVacancyCardProps {
  vacancy: Vacancy;
  onToggleFavorite: (vacancyId: string) => void;
  isTogglingFavorite?: boolean;
}

export const RecommendedVacancyCard = ({
  vacancy,
  onToggleFavorite,
  isTogglingFavorite = false,
}: RecommendedVacancyCardProps) => {
  const navigate = useNavigate();

  const handleViewVacancy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/candidate/vacancies/${vacancy.id}`);
  };

  const handleLikeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleFavorite(vacancy.id);
  };

  return (
    <div className="relative p-0.5 rounded-lg gradient-border-animated">
      <div className="bg-white rounded-lg p-4 h-full aspect-square flex flex-col hover:shadow-md transition-shadow">
        <div className="flex-1 mb-3">
          <div className="flex items-start justify-between mb-2">
            <h3 className="text-base font-semibold text-gray-900 line-clamp-2 flex-1 pr-2">
              {vacancy.title}
            </h3>
            {/* <IconButton
              variant="ghost"
              size="sm"
              onClick={handleLikeClick}
              disabled={isTogglingFavorite}
              aria-label={vacancy.isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'}
              className="flex-shrink-0"
            >
              {vacancy.isFavorite ? (
                <svg
                  className="w-5 h-5 text-color-5"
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
                  className="w-5 h-5 text-gray-400 hover:text-color-5 transition-colors"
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
          <p className="text-sm text-gray-600 mb-2 line-clamp-1">
            {vacancy.organizationName}
          </p>
          <p className="text-sm font-medium text-color-1">{vacancy.salaryLabel}</p>
        </div>
        <div>
          <Button
            onClick={handleViewVacancy}
            className="bg-color-1 hover:bg-color-1/90 text-white w-full text-xs py-2"
            size="sm"
          >
            Смотреть вакансию
          </Button>
        </div>
      </div>
    </div>
  );
};

