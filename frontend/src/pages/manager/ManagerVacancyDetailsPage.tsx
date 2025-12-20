import { useParams } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from '@shared/ui/Card';

export const ManagerVacancyDetailsPage = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Детали вакансии (Менеджер)</h1>
      <Card>
        <CardHeader>
          <CardTitle>Вакансия #{id}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">Детали вакансии для менеджера будут здесь</p>
        </CardContent>
      </Card>
    </div>
  );
};

