import { Card, CardHeader, CardTitle, CardContent } from '@shared/ui/Card';

export const ManagerProfilePage = () => {
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Профиль</h1>
      <Card>
        <CardHeader>
          <CardTitle>Настройки профиля</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700">
            Страница профиля менеджера находится в разработке.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

