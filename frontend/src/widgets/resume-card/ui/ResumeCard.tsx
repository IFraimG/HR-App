import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@shared/ui/Card';
import { Button } from '@shared/ui/Button';
import { IconButton } from '@shared/ui/IconButton';
import { Chip } from '@shared/ui/Chip';
import { formatDaysAgo } from '@shared/lib';
import { useDeleteResume } from '@entities/resume';
import type { Resume } from '@entities/resume';

interface ResumeCardProps {
  resume: Resume;
}

export const ResumeCard = ({ resume }: ResumeCardProps) => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const deleteResumeMutation = useDeleteResume();

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

  const handleShareResume = () => {
    // TODO: Copy share link or implement action
    setIsMenuOpen(false);
  };

  const handleDuplicateResume = () => {
    // TODO: Implement duplicate action
    setIsMenuOpen(false);
  };

  const handleDeleteResume = async () => {
    if (window.confirm('Вы уверены, что хотите удалить это резюме?')) {
      try {
        await deleteResumeMutation.mutateAsync(resume.id);
        setIsMenuOpen(false);
      } catch (error) {
        console.log(error)
      }
    }
  };

  return (
    <Card className="relative">
      <CardContent className="p-6">
        {/* Kebab Menu */}
        <div className="absolute top-4 right-4" ref={menuRef}>
          <IconButton
            variant="ghost"
            size="sm"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Меню действий"
            aria-expanded={isMenuOpen}
          >
            <svg
              className="w-5 h-5 text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
              />
            </svg>
          </IconButton>

          {/* Dropdown Menu */}
          {isMenuOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-50">
              <div className="py-1">
                <button
                  onClick={handleShareResume}
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  Поделиться резюме
                </button>
                <button
                  onClick={handleDuplicateResume}
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  Дублировать резюме
                </button>
                <button
                  onClick={handleDeleteResume}
                  className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  disabled={deleteResumeMutation.isPending}
                >
                  Удалить резюме
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Resume Title and Updated Date */}
        <div className="mb-4 pr-12">
          <h3 className="text-xl font-semibold text-gray-900 mb-1">{resume.title}</h3>
          <p className="text-xs text-gray-500">Обновлено {formatDaysAgo(resume.updatedAt)}</p>
        </div>

        {/* Key Skills */}
        {resume.keySkills && resume.keySkills.length > 0 && (
          <div className="mb-4">
            <p className="text-sm font-medium text-gray-700 mb-2">Ключевые навыки</p>
            <div className="flex flex-wrap gap-2">
              {resume.keySkills.slice(0, 6).map((skill) => (
                <Chip key={skill} variant="default" size="sm">
                  {skill}
                </Chip>
              ))}
              {resume.keySkills.length > 6 && (
                <Chip variant="default" size="sm" className="bg-gray-200 text-gray-600">
                  + ещё {resume.keySkills.length - 6}
                </Chip>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/candidate/resumes/${resume.id}/edit`)}
          >
            Редактировать резюме
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

