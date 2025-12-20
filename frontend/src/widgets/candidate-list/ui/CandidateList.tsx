import { Card, CardHeader, CardTitle, CardContent } from '@shared/ui/Card';
import type { CandidateProfile } from '@entities/candidate';

interface CandidateListProps {
  candidates: CandidateProfile[];
  onCandidateClick?: (candidate: CandidateProfile) => void;
}

export const CandidateList = ({ candidates, onCandidateClick }: CandidateListProps) => {
  if (candidates.length === 0) {
    return <p className="text-gray-600">Кандидаты не найдены</p>;
  }

  return (
    <div className="space-y-4">
      {candidates.map((candidate) => (
        <Card
          key={candidate.id}
          className="cursor-pointer hover:shadow-md"
          onClick={() => onCandidateClick?.(candidate)}
        >
          <CardHeader>
            <CardTitle>{candidate.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">{candidate.email}</p>
            {candidate.resumes && candidate.resumes.length > 0 && (
              <p className="text-sm text-gray-500 mt-2">
                Резюме: {candidate.resumes.length}
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

