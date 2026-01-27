import { useArchiveCandidate, useInviteCandidate, useRejectCandidate } from "@entities/vacancy";
import { formatExperience } from "@shared/lib";
import { cn } from "@shared/lib";
import { Button } from "@shared/ui/Button";
import { Chip } from "@shared/ui/Chip";
import { useRef } from "react";

interface CandidateRowProps {
    candidate: {
      id: string;
      fullName: string;
      age: number | null;
      level: string;
      experienceYears: number | null;
      experienceMonths: number | null;
      overallScore: number;
      matchScore: number;
      testScore?: { earned: number; total: number } | null;
      coverLetter?: string | null;
      reason?: string | null;
      isFavorite?: boolean;
      resumeId?: number;
      status: string;
      archived: boolean;
    };
    vacancyId: string;
    onShowCoverLetter: (candidateId: string, coverLetter: string, name: string) => void;
    onShowComment: (candidateId: string, comment: string, name: string) => void;
    onOpenResume: (candidateId: string) => void;
    inviteMutation: ReturnType<typeof useInviteCandidate>;
    rejectMutation: ReturnType<typeof useRejectCandidate>;
    archiveMutation: ReturnType<typeof useArchiveCandidate>;
}  

export const CandidateRow = ({
    candidate,
    vacancyId,
    onShowCoverLetter,
    onShowComment,
    onOpenResume,
    inviteMutation,
    rejectMutation,
    archiveMutation,
  }: CandidateRowProps) => {
    const handleRowClick = (e: React.MouseEvent<HTMLTableRowElement>) => {
      const target = e.target as HTMLElement;
      const currentTarget = e.currentTarget as HTMLElement;
      
      // Don't open resume if clicking on interactive elements (but exclude the row itself)
      const clickedButton = target.closest('button');
      const clickedRoleButton = target.closest('[role="button"]');
      const clickedActionsContainer = target.closest('.actions-container');
      const clickedStarButton = target.closest('.star-button');
      const clickedLink = target.closest('a');
      const clickedInput = target.closest('input');
      const clickedSelect = target.closest('select');
      const clickedTextarea = target.closest('textarea');
      
      // Check if the clicked element is the row itself (should allow click)
      const isRowClick = clickedRoleButton === currentTarget;
      
      if (
        (clickedButton && clickedButton !== currentTarget) ||
        (clickedRoleButton && !isRowClick) ||
        clickedActionsContainer ||
        clickedStarButton ||
        (clickedLink && clickedLink !== currentTarget) ||
        clickedInput ||
        clickedSelect ||
        clickedTextarea
      ) {
        return;
      }
      // Open resume when clicking anywhere on the row
      onOpenResume(candidate.id);
    };
  
    const handleRowKeyDown = (e: React.KeyboardEvent<HTMLTableRowElement>) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const target = e.target as HTMLElement;
        // Don't trigger if focus is on an interactive element
        if (
          target.closest('button') ||
          target.closest('[role="button"]') ||
          target.closest('.actions-container') ||
          target.closest('a') ||
          target.closest('input') ||
          target.closest('select') ||
          target.closest('textarea')
        ) {
          return;
        }
        onOpenResume(candidate.id);
      }
    };
  console.log("iii", candidate)
    const handleInvite = () => {
      inviteMutation.mutate({ vacancyId, candidateId: candidate.id });
    };
  
    const handleReject = () => {
      rejectMutation.mutate({ vacancyId, candidateId: candidate.id });
    };
  
    const handleArchive = () => {
      archiveMutation.mutate({ vacancyId, candidateId: candidate.id });
    };
  
    const handleCellClick = (e: React.MouseEvent<HTMLTableCellElement>) => {
      e.stopPropagation(); // Prevent row click handler from firing
      const target = e.target as HTMLElement;
      // Don't open resume if clicking on interactive elements
      if (
        target.closest('button') ||
        target.closest('.actions-container') ||
        target.closest('a') ||
        target.closest('input') ||
        target.closest('select') ||
        target.closest('textarea')
      ) {
        return;
      }
      // Open resume when clicking on cell
      onOpenResume(candidate.id);
    };
  
    return (
      <>
      <tr
        className="cursor-pointer hover:bg-gray-50 focus-within:bg-gray-50 transition-colors"
        onClick={handleRowClick}
        onKeyDown={handleRowKeyDown}
        tabIndex={0}
        role="button"
        aria-label={`Открыть резюме кандидата ${candidate.fullName}`}
      >
        <td className="px-4 py-2" onClick={handleCellClick}>
          <div className="text-sm font-medium text-gray-900">{candidate.fullName}</div>
        </td>
        <td className="px-4 py-2 text-xs text-gray-700" onClick={handleCellClick}>{formatExperience(candidate.experienceMonths)}</td>
        <td className="px-4 py-2 text-xs fo nt-medium text-gray-900" onClick={handleCellClick}>{candidate.overallScore}%</td>
        {/* <td className="px-4 py-2 text-xs text-gray-700" onClick={handleCellClick}>{candidate.matchScore}%</td> */}
        <td className="px-4 py-2 text-xs text-gray-700" onClick={handleCellClick}>
          { candidate.overallScore == null || candidate.reason == null || candidate.reason?.length == 0 ? 
          <Chip className="text-nowrap" variant="warning">В очереди</Chip>
          : <Chip className="text-nowrap" variant="success">Готово</Chip>
        }
        </td>
        {/* <td className="px-4 py-2">
          {candidate.coverLetter ? (
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onShowCoverLetter(candidate.id, candidate.coverLetter!, candidate.fullName);
              }}
              onKeyDown={(e) => e.stopPropagation()}
              className="text-xs"
            >
              Показать
            </Button>
          ) : (
            <span className="text-xs text-gray-400">—</span>
          )}
        </td> */}
        <td className="px-4 py-2">
          {candidate.reason ? (
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onShowComment(candidate.id, candidate.reason!, candidate.fullName);
              }}
              onKeyDown={(e) => e.stopPropagation()}
              className="text-xs"
            >
              Показать
            </Button>
          ) : (
            <span className="text-xs text-gray-400">—</span>
          )}
        </td>
        <td className="px-4 py-2 w-48 min-w-[192px]">
          <div className="flex items-center gap-1.5 actions-container">
            <Button
              variant={candidate.status === 'interview' ? 'primary' : 'primary'}
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                handleInvite();
              }}
              onKeyDown={(e) => e.stopPropagation()}
              disabled={candidate.status === 'interview' || candidate.status === 'rejected' || candidate.archived || inviteMutation.isPending}
              className={cn(
                "text-xs flex-shrink-0",
                candidate.status === 'interview' && "bg-green-600 hover:bg-green-600 border-green-600"
              )}
            >
              {candidate.status === 'interview' ? 'Приглашен' : 'Пригласить'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                handleReject();
              }}
              onKeyDown={(e) => e.stopPropagation()}
              disabled={candidate.status === 'interview' || candidate.status === 'rejected' || candidate.archived || rejectMutation.isPending}
              className={cn(
                "text-xs flex-shrink-0",
                candidate.status === 'rejected' && "bg-red-600 hover:bg-red-600 text-white border-red-600"
              )}
            >
              {candidate.status === 'rejected' ? 'Отказано' : 'Отказать'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                handleArchive();
              }}
              onKeyDown={(e) => e.stopPropagation()}
              disabled={candidate.status === 'interview' || candidate.status === 'rejected' || candidate.archived || archiveMutation.isPending}
              className={cn(
                "text-xs flex-shrink-0",
                candidate.archived && "bg-gray-400 hover:bg-gray-400 text-white"
              )}
            >
              {candidate.archived ? 'Архив' : 'В архив'}
            </Button>
          </div>
        </td>
      </tr>
      </>
    );
}