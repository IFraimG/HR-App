import { Button } from "@shared/ui/Button"
import { useNavigate } from "react-router-dom";

interface CreateVacancyErrorProps {
    errorMessage: string
    refetch: () => void
}

export const CreateVacancyError = ({ errorMessage, refetch }: CreateVacancyErrorProps) => {
    const navigate = useNavigate();

    return (
        <div className="space-y-4 rounded-xl border border-red-200 bg-red-50 p-6">
          <p className="text-red-700 font-medium">Ошибка загрузки вакансии</p>
          <p className="text-red-600 text-sm">{errorMessage}</p>
          <div className="flex gap-2 justify-center">
            <Button variant="secondary" onClick={refetch}>
              Попробовать снова
            </Button>
            <Button variant="outline" onClick={() => navigate('/manager/vacancies')}>
              Вернуться к списку
            </Button>
          </div>
        </div>
    )
}