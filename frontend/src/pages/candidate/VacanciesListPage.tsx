import { useState, useMemo } from 'react';
import { VacancyCard } from '@widgets/vacancy-card';
// import { RecommendedVacancyCard } from '@widgets/recommended-vacancy-card';
import { VacancySearchBar } from '@widgets/vacancy-search';
import {
  useVacancies,
  useToggleFavorite,
} from '@entities/vacancy/model/useVacancies';
import { useRecommendedVacancies } from '@entities/vacancy';
import { Button } from '@shared/ui/Button';
import type { Vacancy } from '@entities/vacancy';

export const VacanciesListPage = () => {
  const { data: vacancies, isLoading, error, refetch } = useVacancies();
  const {
    // data: recommendedVacancies,
    // isLoading: isLoadingRecommended,
  } = useRecommendedVacancies();
  const toggleFavoriteMutation = useToggleFavorite();
  const [searchQuery, setSearchQuery] = useState('');

  const handleToggleFavorite = (vacancyId: string) => {
    toggleFavoriteMutation.mutate(vacancyId);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  // Filter vacancies based on search query
  const filteredVacancies = useMemo(() => {
    if (!vacancies) return [];
    if (!searchQuery.trim()) return vacancies;

    const query = searchQuery.toLowerCase().trim();
    return vacancies.filter(
      (vacancy: Vacancy) =>
        vacancy.title.toLowerCase().includes(query) ||
        vacancy.organizationName?.toLowerCase().includes(query) ||
        vacancy.district.toLowerCase().includes(query)
    );
  }, [vacancies, searchQuery]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <VacancySearchBar onSearch={handleSearch} />
        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-900">Вакансии</h2>
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-32 bg-gray-200 animate-pulse rounded-lg"
                aria-label="Loading vacancy"
              />
            ))}
          </div>
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-900">Рекомендации</h2>
            <p className="text-sm text-gray-600">
              Эти вакансии с большой вероятностью вам подойдут
            </p>
            <div className="grid grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="aspect-square bg-gray-200 animate-pulse rounded-lg"
                  aria-label="Loading recommended vacancy"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <VacancySearchBar onSearch={handleSearch} />
        <div className="p-6 bg-color-5/10 border border-color-5 rounded-lg">
          <p className="text-color-5 mb-4">Произошла ошибка при загрузке вакансий</p>
          <Button onClick={() => refetch()} variant="outline">
            Попробовать снова
          </Button>
        </div>
      </div>
    );
  }

  if (!vacancies || vacancies.length === 0) {
    return (
      <div className="space-y-4">
        <VacancySearchBar onSearch={handleSearch} />
        <div className="p-6 bg-gray-50 rounded-lg text-center">
          <p className="text-gray-600">Вакансии не найдены</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <VacancySearchBar onSearch={handleSearch} />
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
        {/* Left Column - Vacancies */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-gray-900">Вакансии</h2>
          {filteredVacancies.length === 0 && searchQuery ? (
            <div className="p-6 bg-gray-50 rounded-lg text-center">
              <p className="text-gray-600">По запросу "{searchQuery}" ничего не найдено</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredVacancies.map((vacancy) => (
                <VacancyCard
                  key={vacancy.id}
                  vacancy={vacancy}
                  onToggleFavorite={handleToggleFavorite}
                  isTogglingFavorite={toggleFavoriteMutation.isPending}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right Column - Recommendations */}
        <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Рекомендации</h2>
          <p className="text-sm text-gray-600">
          Нам осталось совсем чуть-чуть! <br></br>
          Скоро здесь будут вакансии, которые подойдут вам по навыкам и опыту $)
          </p>
        </div>
          {/* {isLoadingRecommended ? (
            <div className="grid grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="aspect-square bg-gray-200 animate-pulse rounded-lg"
                  aria-label="Loading recommended vacancy"
                />
              ))}
            </div>
          ) : recommendedVacancies && recommendedVacancies.length > 0 ? (
            <div className="grid grid-cols-2 gap-4">
              {recommendedVacancies.map((vacancy) => (
                <RecommendedVacancyCard
                  key={vacancy.id}
                  vacancy={vacancy}
                  onToggleFavorite={handleToggleFavorite}
                  isTogglingFavorite={toggleFavoriteMutation.isPending}
                />
              ))}
            </div>
          ) : (
            <div className="p-4 bg-gray-50 rounded-lg text-center">
              <p className="text-sm text-gray-600">Рекомендации пока недоступны</p>
            </div>
          )} */}
        </div>
      </div>
    </div>
  );
};
