import { Card, CardContent } from '@shared/ui/Card';
import type { CandidateProfileMini } from '@entities/resume';
import { cn } from '@shared/lib/utils';

interface CandidateProfileMiniCardProps {
  profile: CandidateProfileMini;
}

const jobSearchStatusLabels: Record<CandidateProfileMini['jobSearchStatus'], string> = {
  actively_looking: 'Активно ищу работу',
  considering_offers: 'Рассматриваю предложения',
  not_looking: 'Не ищу работу',
};

const jobSearchStatusColors: Record<CandidateProfileMini['jobSearchStatus'], string> = {
  actively_looking: 'bg-green-100 text-green-800',
  considering_offers: 'bg-yellow-100 text-yellow-800',
  not_looking: 'bg-gray-100 text-gray-800',
};

export const CandidateProfileMiniCard = ({ profile }: CandidateProfileMiniCardProps) => {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 truncate">{profile.fullName}</h3>
            <p className="text-sm text-gray-600 mt-1">{profile.telegram}</p>
          </div>
          <div className="flex-shrink-0">
            <span
              className={cn(
                'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium',
                jobSearchStatusColors[profile.jobSearchStatus]
              )}
            >
              {jobSearchStatusLabels[profile.jobSearchStatus]}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

