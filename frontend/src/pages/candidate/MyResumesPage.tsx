import { useNavigate } from 'react-router-dom';
import { Button } from '@shared/ui/Button';
import { CandidateProfileMiniCard } from '@widgets/candidate-profile-mini-card';
import { ResumeCard } from '@widgets/resume-card';
// import { ProfileHealthCard } from '@widgets/profile-health-card';
import { useCandidateResumes, useCandidateProfileMini, useCreateResume } from '@entities/resume';

export const MyResumesPage = () => {
  const navigate = useNavigate();
  const {
    data: resumes,
    isLoading: isLoadingResumes,
    error: resumesError,
    refetch: refetchResumes,
  } = useCandidateResumes();
  const {
    data: profileMini,
    isLoading: isLoadingProfile,
    error: profileError,
  } = useCandidateProfileMini();
  const createResumeMutation = useCreateResume();

  const handleCreateResume = async () => {
    try {
      const newResume = await createResumeMutation.mutateAsync();
      navigate(`/candidate/resumes/${newResume.id}/edit`);
    } catch (error) {
      console.log(error)
    }
  };

  return (
    <div className="space-y-6">
      {/* Profile Card */}
      {isLoadingProfile ? (
        <div className="h-24 bg-gray-200 animate-pulse rounded-lg" aria-label="Loading profile" />
      ) : profileError ? (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600">Ошибка загрузки профиля</p>
        </div>
      ) : profileMini ? (
        <CandidateProfileMiniCard profile={profileMini} />
      ) : null}

      {/* Section Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <h1 className="text-3xl font-bold text-gray-900">Мои резюме</h1>
        {!isLoadingResumes && resumes && resumes.length > 0 ? (
          <div className="w-full sm:w-auto">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm font-medium text-blue-900 mb-2">
                Резюме уже создано — второе резюме не требуется
              </p>
              <p className="text-sm text-blue-700">
                Если требуется помощь или консультация — свяжитесь с поддержкой, мы подскажем и доведём до результата.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex gap-3 flex-wrap">
            <Button
              size="sm"
              onClick={handleCreateResume}
              isLoading={createResumeMutation.isPending}
            >
              Создать резюме
            </Button>
          </div>
        )}
      </div>

      {/* Resumes List */}
      {isLoadingResumes ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-64 bg-gray-200 animate-pulse rounded-lg"
              aria-label="Loading resume"
            />
          ))}
        </div>
      ) : resumesError ? (
        <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600 mb-4">Произошла ошибка при загрузке резюме</p>
          <Button variant="outline" size="sm" onClick={() => refetchResumes()}>
            Попробовать снова
          </Button>
        </div>
      ) : !resumes || resumes.length === 0 ? (
        <div className="p-6 bg-gray-50 rounded-lg text-center">
          <p className="text-gray-600 mb-4">У вас пока нет резюме</p>
          <Button
            size="sm"
            onClick={handleCreateResume}
            isLoading={createResumeMutation.isPending}
          >
            Создать первое резюме
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {resumes.map((resume) => (
            <ResumeCard key={resume.id} resume={resume} />
          ))}
        </div>
      )}
    </div>
  );
};

