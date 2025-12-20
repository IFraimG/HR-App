import { useNavigate } from 'react-router-dom';
import { VacancyCard } from '@widgets/vacancy-card';
import { Button } from '@shared/ui/Button';
import { useFavoriteVacancies, useToggleFavorite } from '@entities/vacancy/model/useVacancies';

export const CandidateFavoriteVacanciesPage = () => {
  const navigate = useNavigate();
  const { data: favoriteVacancies, isLoading, error, refetch } = useFavoriteVacancies();
  const toggleFavoriteMutation = useToggleFavorite();

  const handleToggleFavorite = (vacancyId: string) => {
    toggleFavoriteMutation.mutate(vacancyId);
  };

  const handleGoToSearch = () => {
    navigate('/candidate/vacancies');
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Избранные вакансии</h1>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 bg-gray-200 animate-pulse rounded-lg"
              aria-label="Loading vacancy"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Избранные вакансии</h1>
        <div className="p-6 bg-color-5/10 border border-color-5 rounded-lg">
          <p className="text-color-5 mb-4">Произошла ошибка при загрузке избранных вакансий</p>
          <Button onClick={() => refetch()} variant="outline">
            Попробовать снова
          </Button>
        </div>
      </div>
    );
  }

  if (!favoriteVacancies || favoriteVacancies.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Избранные вакансии</h1>
        <div className="p-12 bg-gray-50 rounded-lg text-center">
          <div className="max-w-md mx-auto space-y-4">
            <svg
              className="w-16 h-16 text-gray-400 mx-auto"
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
            <h2 className="text-2xl font-semibold text-gray-900">
              У вас пока нет избранных вакансий
            </h2>
            <p className="text-gray-600">
              Отметьте понравившиеся вакансии лайком, и они появятся здесь.
            </p>
            <div className="pt-4">
              <Button
                onClick={handleGoToSearch}
                className="bg-color-1 hover:bg-color-1/90 text-white"
              >
                Перейти к поиску вакансий
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Избранные вакансии</h1>
      <div className="space-y-4">
        {favoriteVacancies.map((vacancy) => (
          <VacancyCard
            key={vacancy.id}
            vacancy={vacancy}
            onToggleFavorite={handleToggleFavorite}
            isTogglingFavorite={toggleFavoriteMutation.isPending}
          />
        ))}
      </div>
    </div>
  );
};

