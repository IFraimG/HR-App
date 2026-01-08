
export const CandidateFavouriteVacanciesLoader = () => {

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