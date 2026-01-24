import { Card, CardContent } from "@shared/ui/Card"
import { CandidateRow } from "./CandidateRow"
import { RankedCandidate, useArchiveCandidate, useInviteCandidate, useRejectCandidate } from "@entities/vacancy"
import { CommentModalInterface, CoverLetterModalInterface, filteredCandidates, FilterSettingsInterface, ResumeModalInterface } from "@features/manager-vacancy-candidates"
import { RankedCandidateHeader } from "./RankedCandidateHeader"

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
                    <RankedCandidateHeader 
                        openFilter={openFilter} 
                        setOpenFilter={setOpenFilter} 
                    />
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