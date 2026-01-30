import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  useManagerVacancies,
  useVacancySummary,
  useRankedCandidates,
} from '@entities/vacancy';
import { 
  CommentModalInterface, 
  CoverLetterModalInterface, 
  FilterSettingsInterface,
  RankedCandidatesList, 
  ResumeModalInterface 
} from '@features/manager-vacancy-candidates';
import { 
  ExperienceFilter, 
  MatchFilter, 
  SkillsFilter, 
  TestFilter,
} from '@features/manager-vacancy-candidates'
import { Metricksblock } from '@widgets/metricks-block';
import { CommentModal } from '@widgets/comment-modal';
import { CoverLetterModal } from '@widgets/cover-letter-modal';
import { ResumeModal } from '@widgets/resume-modal';
import { FilterDropdown } from '@shared/ui/FilterDropdown';
import { VacancyHeader } from './VacancyHeader';


export const ManagerVacancyCandidatesPage = () => {
  const { id: vacancyId } = useParams<{ id: string }>();
  const [coverLetterModal, setCoverLetterModal] = useState<CoverLetterModalInterface>({
    isOpen: false,
    candidateId: '',
    coverLetter: '',
    candidateName: '',
  });

  const [commentModal, setCommentModal] = useState<CommentModalInterface>({
    isOpen: false,
    candidateId: '',
    comment: '',
    candidateName: '',
  });

  const [resumeModal, setResumeModal] = useState<ResumeModalInterface>({
    isOpen: false,
    resumeId: null,
    candidateName: '',
    supportData: null
  });
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [openFilter, setOpenFilter] = useState<FilterSettingsInterface | null>(null);
  const [favoriteCandidates, setFavoriteCandidates] = useState<Set<string>>(new Set());

  const { data: allVacancies } = useManagerVacancies('active');
console.log(allVacancies)

  const archivedVacancies = useManagerVacancies('archived');
  const vacancy =
    allVacancies?.find((v) => v.id === vacancyId) ||
    archivedVacancies.data?.find((v) => v.id === vacancyId);

  const { data: summary, isLoading: isLoadingSummary } = useVacancySummary(vacancyId || '');
  const { data: candidates, isLoading: isLoadingCandidates } = useRankedCandidates(vacancyId ?? '');
  
  // Initialize favorite candidates from API data (only once when candidates are first loaded)
  useEffect(() => {
    if (candidates && favoriteCandidates.size === 0) {
      const initialFavorites = new Set<string>();
      candidates.forEach((candidate) => {
        if (candidate.isFavorite) {
          initialFavorites.add(candidate.id);
        }
      });
      if (initialFavorites.size > 0) {
        setFavoriteCandidates(initialFavorites);
      }
    }
  }, [candidates, favoriteCandidates.size]);

  const handleCloseCoverLetterModal = () => {
    setCoverLetterModal({
      isOpen: false,
      candidateId: '',
      coverLetter: '',
      candidateName: '',
    });
  };


  const handleCloseCommentModal = () => {
    setCommentModal({
      isOpen: false,
      candidateId: '',
      comment: '',
      candidateName: '',
    });
  };

  const handleCloseResumeModal = () => {
    setResumeModal({
      isOpen: false,
      resumeId: null,
      candidateName: '',
      supportData: null
    });
  };

  // NOT USED
  // const handleToggleFavorite = (candidateId: string, isFavorite: boolean) => {
  //   setFavoriteCandidates((prev) => {
  //     const newSet = new Set(prev);
  //     if (isFavorite) {
  //       newSet.add(candidateId);
  //     } else {
  //       newSet.delete(candidateId);
  //     }
  //     return newSet;
  //   });
  //   // TODO: Implement API call to update favorite status
  // }


  const handleFilterChange = (columnKey: string, filterData: any) => {
    setFilters((prev) => ({
      ...prev,
      [columnKey]: filterData,
    }));
  }
  

  if (!vacancyId) {
    return (
      <div className="p-6 text-center text-red-600">Ошибка: ID вакансии не указан</div>
    );
  }


  return (
    <div className="space-y-6">
      {/* Vacancy Header */}
      <VacancyHeader
        vacancy={ vacancy } 
        vacancyId={ vacancyId }
      />

      {/* Metrics Block */}
      {isLoadingSummary ? (
        <div className="text-center py-8 text-gray-500">Загрузка метрик...</div>
      ) : summary ? (
        <Metricksblock summary={ summary } />
      ) : null}

      {/* Ranked Candidates List */}
      <RankedCandidatesList
        favoriteCandidates={ favoriteCandidates }
        candidates={ candidates }
        filters={ filters }
        vacancyId={ vacancyId }
        setCoverLetterModal={ setCoverLetterModal }
        setCommentModal={ setCommentModal }
        setResumeModal={ setResumeModal }
        setOpenFilter={ setOpenFilter }
        isLoadingCandidates={ isLoadingCandidates }
        openFilter={ openFilter }
      />

      {/* Cover Letter Modal */}
      <CoverLetterModal
        isOpen={coverLetterModal.isOpen}
        onClose={handleCloseCoverLetterModal}
        coverLetter={coverLetterModal.coverLetter}
        candidateName={coverLetterModal.candidateName}
      />

      {/* Comment Modal */}
      <CommentModal
        isOpen={commentModal.isOpen}
        onClose={handleCloseCommentModal}
        comment={commentModal.comment}
        candidateName={commentModal.candidateName}
      />

      {/* Resume Modal */}
      <ResumeModal
        isOpen={resumeModal.isOpen}
        onClose={handleCloseResumeModal}
        resumeId={resumeModal.resumeId}
        candidateName={resumeModal.candidateName}
        supportData={resumeModal.supportData}
      />

      {/* Filter Dropdowns */}
      {openFilter && (
        <FilterDropdown
          isOpen={true}
          onClose={() => setOpenFilter(null)}
          position={openFilter.position}
        >
          {openFilter.column === 'experience' && (
            <ExperienceFilter
              columnKey="experience"
              onFilterChange={handleFilterChange}
              currentFilters={filters.experience}
            />
          )}
          {openFilter.column === 'match' && (
            <MatchFilter
              columnKey="match"
              onFilterChange={handleFilterChange}
              currentFilters={filters.match}
            />
          )}
          {openFilter.column === 'skills' && (
            <SkillsFilter
              columnKey="skills"
              onFilterChange={handleFilterChange}
              currentFilters={filters.skills}
            />
          )}
          {openFilter.column === 'test' && (
            <TestFilter
              columnKey="test"
              onFilterChange={handleFilterChange}
              currentFilters={filters.test}
            />
          )}
        </FilterDropdown>
      )}
    </div>
  );
};
