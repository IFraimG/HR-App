// import { RecommendedVacancyCard } from '@widgets/recommended-vacancy-card';
// import { useRecommendedVacancies } from '@entities/vacancy';
// import { useToggleFavorite } from '@entities/vacancy/model/useVacancies';

export const RecommendationsBlock = () => {
  // const {
    // data: recommendedVacancies,
    // isLoading: isLoadingRecommended,
  // } = useRecommendedVacancies();
  // const toggleFavoriteMutation = useToggleFavorite();

  // const handleToggleFavorite = (vacancyId: string) => {
  //   toggleFavoriteMutation.mutate(vacancyId);
  // };

  return (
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
  );
};

