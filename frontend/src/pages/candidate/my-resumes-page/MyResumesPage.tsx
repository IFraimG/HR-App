import { useNavigate } from 'react-router-dom';
import { Button } from '@shared/ui/Button';
import { CandidateProfileMiniCard } from '@widgets/candidate-profile-mini-card';
import { ResumeCard } from '@widgets/resume-card';
// import { ProfileHealthCard } from '@widgets/profile-health-card';
import { useCandidateResumes, useCandidateProfileMini, useCreateResume } from '@entities/resume';
import { MyResumeHeader } from './ui/MyResumeHeader';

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
      <MyResumeHeader 
        isLoadingResumes={ isLoadingResumes } 
        resumes={ resumes }
        isPending={ createResumeMutation.isPending }
        handleCreateResume={ handleCreateResume }
      />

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

