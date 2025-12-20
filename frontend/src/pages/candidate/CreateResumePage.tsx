import { useParams } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from '@shared/ui/Card';
import { Button } from '@shared/ui/Button';
import { Input } from '@shared/ui/Input';

export const CreateResumePage = () => {
  const { id } = useParams<{ id?: string }>();
  const isEdit = !!id;

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">
        {isEdit ? 'Редактировать резюме' : 'Создать резюме'}
      </h1>
      <Card>
        <CardHeader>
          <CardTitle>Резюме</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4">
            <Input label="Название" placeholder="Название резюме" />
            <Input label="Опыт работы" placeholder="Опыт работы" />
            <Input label="Навыки" placeholder="Навыки" />
            <Button type="submit">{isEdit ? 'Сохранить' : 'Создать'}</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

