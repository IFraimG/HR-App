import { VacancySummary } from "@entities/vacancy"
import { Card, CardContent } from "@shared/ui/Card"

interface MetricksBlockProps {
    summary: VacancySummary | undefined
}

export const Metricksblock = ({ summary }: MetricksBlockProps) => {

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Card>
            <CardContent className="p-4">
              <div className="text-sm text-gray-600 mb-1">Просмотры</div>
              <div className="text-2xl font-bold text-gray-900">{summary?.viewsCount}</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-sm text-gray-600 mb-1">Отклики</div>
              <div className="text-2xl font-bold text-gray-900">{summary?.responsesCount}</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-sm text-gray-600 mb-1">Завершили тест</div>
              <div className="text-2xl font-bold text-gray-900">{summary?.completedTestCount}</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-sm text-gray-600 mb-1">Успешно прошли тест</div>
              <div className="text-2xl font-bold text-gray-900">{summary?.passedTestCount}</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-sm text-gray-600 mb-1">Средний score теста</div>
              <div className="text-2xl font-bold text-gray-900">
                {summary?.averageTestScore !== null
                  ? summary?.averageTestScore.toFixed(1)
                  : '—'}
              </div>
            </CardContent>
          </Card>
        </div>
    )
}