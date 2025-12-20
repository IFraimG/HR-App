import { Card, CardContent } from '@shared/ui/Card';

export const ExpertRecommendationCard = () => {
  return (
    <Card className="bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200">
      <CardContent className="p-5">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Помощь эксперта</h3>
        <p className="text-sm text-gray-700 mb-4 leading-relaxed">
          Совсем скоро мы предоставим возможность доступно и эффективно улучшить ваше резюме! Нам нужно немного больше времени, чтобы обучить модели ;)
        </p>
      </CardContent>
    </Card>
  );
};

