import { Card, CardHeader, CardTitle, CardContent } from '@shared/ui/Card';
import { Button } from '@shared/ui/Button';
import type { Vacancy } from '@entities/vacancy';

interface VacancyListProps {
  vacancies: Vacancy[];
  onVacancyClick?: (vacancy: Vacancy) => void;
  onApply?: (vacancy: Vacancy) => void;
}

export const VacancyList = ({ vacancies, onVacancyClick, onApply }: VacancyListProps) => {
  if (vacancies.length === 0) {
    return <p className="text-gray-600">Вакансии не найдены</p>;
  }

  return (
    <div className="space-y-4">
      {vacancies.map((vacancy) => (
        <Card key={vacancy.id} className="cursor-pointer hover:shadow-md">
          <CardHeader>
            <CardTitle
              onClick={() => onVacancyClick?.(vacancy)}
              className="hover:text-blue-600"
            >
              {vacancy.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-2">{vacancy.description}</p>
            {vacancy.organizationName && (
              <p className="text-sm text-gray-500 mb-4">{vacancy.organizationName}</p>
            )}
            {onApply && (
              <Button size="sm" onClick={() => onApply(vacancy)}>
                Откликнуться
              </Button>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

