import { Card, CardContent } from '@shared/ui/Card';
import type { Resume } from '@entities/resume';

interface ResponsesCardProps {
  resumes?: Resume[];
}

export const ResponsesCard = ({ resumes = [] }: ResponsesCardProps) => {
  // TODO: Fetch real responses data from API
  const totalResponses = 0;
  const responsesByResume = resumes.length > 0
    ? resumes.slice(0, 2).map((resume) => ({
        title: resume.title,
        count: 0,
      }))
    : [];

  return (
    <Card>
      <CardContent className="p-5">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Отклики</h3>
        <div className="mb-4">
          <p className="text-3xl font-bold text-gray-900">{totalResponses}</p>
          <p className="text-sm text-gray-600 mt-1">откликов за неделю</p>
        </div>
        <div className="space-y-2 mb-4">
          {responsesByResume.map((item, index) => (
            <div key={index} className="text-sm">
              <span className="text-gray-700">Резюме &quot;{item.title}&quot; — </span>
              <span className="font-semibold text-gray-900">{item.count} откликов</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-500">Статистика обновляется каждый день.</p>
      </CardContent>
    </Card>
  );
};

