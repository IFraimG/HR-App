import { Card, CardContent } from "@shared/ui/Card"
import { CandidateRow } from "./CandidateRow"
import { RankedCandidate, useArchiveCandidate, useInviteCandidate, useRejectCandidate } from "@entities/vacancy"
import { useRef } from "react"
import { CommentModalInterface, CoverLetterModalInterface, filteredCandidates, FilterSettingsInterface, ResumeModalInterface } from "@features/manager-vacancy-candidates"

interface RankedCandidatesListProps {
    favoriteCandidates: Set<string>
    candidates: RankedCandidate[] | undefined
    filters: Record<string, any>
    vacancyId: string
    setCoverLetterModal: (coverModal: CoverLetterModalInterface) => void
    setCommentModal: (commentModal: CommentModalInterface) => void
    setResumeModal: (resumeModal: ResumeModalInterface) => void
    setOpenFilter: (filter: FilterSettingsInterface | null) => void
    isLoadingCandidates: boolean
    openFilter: FilterSettingsInterface | null
}

export const RankedCandidatesList = ({ 
    favoriteCandidates, 
    candidates, 
    filters, 
    vacancyId, 
    setCoverLetterModal,
    setCommentModal,
    setResumeModal,
    isLoadingCandidates,
    setOpenFilter,
    openFilter
 }: RankedCandidatesListProps) => {
    const filterButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

    const inviteMutation = useInviteCandidate();
    const rejectMutation = useRejectCandidate();
    const archiveCandidateMutation = useArchiveCandidate();
  

    const handleShowCoverLetter = (candidateId: string, coverLetter: string, name: string) => {
        setCoverLetterModal({
          isOpen: true,
          candidateId,
          coverLetter,
          candidateName: name,
        });
    }

    const handleShowComment = (candidateId: string, comment: string, name: string) => {
        setCommentModal({
          isOpen: true,
          candidateId,
          comment,
          candidateName: name,
        });
    }

    const handleOpenResume = (candidateId: string) => {
        const candidate = candidates?.find((c) => c.id === candidateId);
        
        if (candidate?.resumeId) {
          setResumeModal({
            isOpen: true,
            resumeId: String(candidate.resumeId),
            candidateName: candidate.fullName,
            supportData: candidate.supportData
          });
        }
    }    
    
  const handleFilterClick = (column: string, event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const button = filterButtonRefs.current[column];
    if (!button) return;

    const rect = button.getBoundingClientRect();
    const position = {
      top: rect.bottom + window.scrollY + 4,
      left: rect.left + window.scrollX,
    };

    if (openFilter?.column === column) {
      setOpenFilter(null);
    } else {
      setOpenFilter({ column, position });
    }
  };

    // Sort candidates: favorites first, then by overallScore descending
    const sortedCandidates = [...filteredCandidates(candidates, filters)].sort((a, b) => {
        const aIsFavorite = favoriteCandidates.has(a.id);
        const bIsFavorite = favoriteCandidates.has(b.id);
        
        // Favorites first
        if (aIsFavorite && !bIsFavorite) return -1;
        if (!aIsFavorite && bIsFavorite) return 1;
        
        // Then by overallScore descending
        return b.overallScore - a.overallScore;
      });

    return (
        <Card>
            <CardContent className="p-0">
            {isLoadingCandidates ? (
                <div className="p-8 text-center text-gray-500">Загрузка кандидатов...</div>
            ) : !candidates || candidates.length === 0 ? (
                <div className="p-8 text-center text-gray-500">Кандидаты не найдены</div>
            ) : (
                <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th
                                scope="col"
                                className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                            >
                            ФИО
                            </th>
                            <th
                                scope="col"
                                className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                            >
                            <div className="flex items-center gap-1">
                                <span>Опыт</span>
                                <button
                                    type="button"
                                    ref={(el) => (filterButtonRefs.current['experience'] = el)}
                                    onClick={(e) => handleFilterClick('experience', e)}
                                    className="p-0.5 hover:bg-gray-200 rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                    aria-label="Фильтр по опыту"
                                >
                                <svg
                                    className="w-3 h-3 text-gray-600"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M19 9l-7 7-7-7"
                                    />
                                </svg>
                                </button>
                            </div>
                            </th>
                            <th
                                scope="col"
                                className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                            >
                            <div className="flex items-center gap-1">
                                <span>Match</span>
                                <button
                                    type="button"
                                    ref={(el) => (filterButtonRefs.current['match'] = el)}
                                    onClick={(e) => handleFilterClick('match', e)}
                                    className="p-0.5 hover:bg-gray-200 rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                    aria-label="Фильтр по match score"
                                >
                                <svg
                                    className="w-3 h-3 text-gray-600"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M19 9l-7 7-7-7"
                                    />
                                </svg>
                                </button>
                            </div>
                            </th>
                            {/* <th
                                scope="col"
                              className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                            >
                            <div className="flex items-center gap-1">
                                <span>Навыки</span>
                                <button
                                    type="button"
                                    ref={(el) => (filterButtonRefs.current['skills'] = el)}
                                    onClick={(e) => handleFilterClick('skills', e)}
                                    className="p-0.5 hover:bg-gray-200 rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                    aria-label="Фильтр по навыкам"
                                >
                                <svg
                                    className="w-3 h-3 text-gray-600"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M19 9l-7 7-7-7"
                                    />
                                </svg>
                                </button>
                            </div>
                            </th> */}
                            <th
                                scope="col"
                                className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                            >
                                Письмо
                            </th>
                            <th
                                scope="col"
                                className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                            >
                                Комментарий
                            </th>
                            <th
                                scope="col"
                                className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 w-48 min-w-[192px]"
                            >
                                Действия
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {sortedCandidates.map((candidate) => (
                            <CandidateRow
                            key={candidate.id}
                            candidate={{
                                ...candidate,
                                isFavorite: favoriteCandidates.has(candidate.id),
                            }}
                            vacancyId={vacancyId}
                            onShowCoverLetter={handleShowCoverLetter}
                            onShowComment={handleShowComment}
                            onOpenResume={handleOpenResume}
                            inviteMutation={inviteMutation}
                            rejectMutation={rejectMutation}
                            archiveMutation={archiveCandidateMutation}
                            />
                        ))}
                    </tbody>
                </table>
                </div>
            )}
            </CardContent>
        </Card>
    )
}