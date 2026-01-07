import { Button } from "@shared/ui/Button"

interface CandidateFavouriteVacanciesErrorProps {
    refetch: () => void
}

export const CandidateFavouriteVacanciesError = ({ refetch }: CandidateFavouriteVacanciesErrorProps) => {

    return (
        <div className="space-y-6">
          <h1 className="text-3xl font-bold text-gray-900">Избранные вакансии</h1>
          <div className="p-6 bg-color-5/10 border border-color-5 rounded-lg">
            <p className="text-color-5 mb-4">Произошла ошибка при загрузке избранных вакансий</p>
            <Button onClick={refetch} variant="outline">
              Попробовать снова
            </Button>
          </div>
        </div>
    )
}