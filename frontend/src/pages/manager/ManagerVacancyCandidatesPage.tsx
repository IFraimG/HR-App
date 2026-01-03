import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  useManagerVacancies,
  useArchiveManagerVacancy,
  useCloseManagerVacancy,
  useVacancySummary,
  useRankedCandidates,
  useInviteCandidate,
  useRejectCandidate,
  useArchiveCandidate,
  useVacancyLanguages,
} from '@entities/vacancy';
import { useResume } from '@entities/resume';
import { Card, CardContent } from '@shared/ui/Card';
import { Button } from '@shared/ui/Button';
import { Modal } from '@shared/ui/Modal';
import { cn } from '@shared/lib/utils';
import { useToast } from '@shared/ui/Toast';

const formatDate = (date: string) => {
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date));
};

const getDaysUntilExpiration = (expiresAt: string): number => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiration = new Date(expiresAt);
  expiration.setHours(0, 0, 0, 0);
  const diffTime = expiration.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

const formatExperience = (months: number | null): string => {
  if (months === null || months === 0) return '—';
  
  const totalMonths = Math.floor(months);
  const years = Math.floor(totalMonths / 12);
  const remainingMonths = totalMonths % 12;
  
  const parts: string[] = [];
  
  // Format years
  if (years > 0) {
    if (years === 1) {
      parts.push('1 год');
    } else if (years >= 2 && years <= 4) {
      parts.push(`${years} года`);
    } else {
      parts.push(`${years} лет`);
    }
  }
  
  // Format months
  if (remainingMonths > 0) {
    if (remainingMonths === 1) {
      parts.push('1 месяц');
    } else if (remainingMonths >= 2 && remainingMonths <= 4) {
      parts.push(`${remainingMonths} месяца`);
    } else {
      parts.push(`${remainingMonths} месяцев`);
    }
  }
  
  // If no years and no months (shouldn't happen, but handle edge case)
  if (parts.length === 0) {
    return '—';
  }
  
  return parts.join(' ');
};

interface FilterDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  position: { top: number; left: number };
  children: React.ReactNode;
}

const FilterDropdown = ({ isOpen, onClose, position, children }: FilterDropdownProps) => {
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={dropdownRef}
      className="absolute z-50 mt-1 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5"
      style={{ top: `${position.top}px`, left: `${position.left}px` }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="p-3">{children}</div>
    </div>
  );
};

interface ColumnFilterProps {
  columnKey: string;
  onFilterChange: (columnKey: string, filters: any) => void;
  currentFilters?: any;
}

interface RangeSliderProps {
  min: number;
  max: number;
  step?: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
  className?: string;
}

const RangeSlider = ({ min, max, step = 1, value, onChange, className }: RangeSliderProps) => {
  const [minVal, maxVal] = value;

  const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newMin = Math.min(Number(e.target.value), maxVal);
    onChange([newMin, maxVal]);
  };

  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newMax = Math.max(Number(e.target.value), minVal);
    onChange([minVal, newMax]);
  };

  const minPercent = ((minVal - min) / (max - min)) * 100;
  const maxPercent = ((maxVal - min) / (max - min)) * 100;

  return (
    <div className={cn('relative h-6', className)}>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={minVal}
        onChange={handleMinChange}
        className="absolute w-full h-1 bg-transparent appearance-none pointer-events-none z-10 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-600 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:shadow-sm [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-blue-600 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:border-0"
      />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={maxVal}
        onChange={handleMaxChange}
        className="absolute w-full h-1 bg-transparent appearance-none pointer-events-none z-10 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-600 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:shadow-sm [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-blue-600 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:border-0"
      />
      <div className="absolute w-full h-1 bg-gray-200 rounded-full top-1/2 -translate-y-1/2" />
      <div
        className="absolute h-1 bg-blue-600 rounded-full top-1/2 -translate-y-1/2"
        style={{ left: `${minPercent}%`, width: `${maxPercent - minPercent}%` }}
      />
    </div>
  );
};

const ExperienceFilter = ({ onFilterChange, currentFilters }: ColumnFilterProps) => {
  const minDefault = 0;
  const maxDefault = 20;
  const [range, setRange] = useState<[number, number]>([
    currentFilters?.min !== undefined ? currentFilters.min : minDefault,
    currentFilters?.max !== undefined ? currentFilters.max : maxDefault,
  ]);

  const handleRangeChange = (newRange: [number, number]) => {
    setRange(newRange);
    onFilterChange('experience', {
      min: newRange[0] !== minDefault ? newRange[0] : undefined,
      max: newRange[1] !== maxDefault ? newRange[1] : undefined,
    });
  };

  return (
    <div className="space-y-3">
      <div className="text-xs font-semibold text-gray-700 mb-2">Опыт (лет)</div>
      <RangeSlider
        min={minDefault}
        max={maxDefault}
        step={0.5}
        value={range}
        onChange={handleRangeChange}
      />
      <div className="flex justify-between text-xs text-gray-500">
        <span>{range[0]} лет</span>
        <span>{range[1]} лет</span>
      </div>
    </div>
  );
};

const MatchFilter = ({ onFilterChange, currentFilters }: ColumnFilterProps) => {
  const minDefault = 0;
  const maxDefault = 100;
  const [range, setRange] = useState<[number, number]>([
    currentFilters?.min !== undefined ? currentFilters.min : minDefault,
    currentFilters?.max !== undefined ? currentFilters.max : maxDefault,
  ]);

  const handleRangeChange = (newRange: [number, number]) => {
    setRange(newRange);
    onFilterChange('match', {
      min: newRange[0] !== minDefault ? newRange[0] : undefined,
      max: newRange[1] !== maxDefault ? newRange[1] : undefined,
    });
  };

  return (
    <div className="space-y-3">
      <div className="text-xs font-semibold text-gray-700 mb-2">Match score (%)</div>
      <RangeSlider
        min={minDefault}
        max={maxDefault}
        step={1}
        value={range}
        onChange={handleRangeChange}
      />
      <div className="flex justify-between text-xs text-gray-500">
        <span>{range[0]}%</span>
        <span>{range[1]}%</span>
      </div>
    </div>
  );
};

const SkillsFilter = ({ onFilterChange, currentFilters }: ColumnFilterProps) => {
  const minDefault = 0;
  const maxDefault = 100;
  const [range, setRange] = useState<[number, number]>([
    currentFilters?.min !== undefined ? currentFilters.min : minDefault,
    currentFilters?.max !== undefined ? currentFilters.max : maxDefault,
  ]);

  const handleRangeChange = (newRange: [number, number]) => {
    setRange(newRange);
    onFilterChange('skills', {
      min: newRange[0] !== minDefault ? newRange[0] : undefined,
      max: newRange[1] !== maxDefault ? newRange[1] : undefined,
    });
  };

  return (
    <div className="space-y-3">
      <div className="text-xs font-semibold text-gray-700 mb-2">Навыки (%)</div>
      <RangeSlider
        min={minDefault}
        max={maxDefault}
        step={1}
        value={range}
        onChange={handleRangeChange}
      />
      <div className="flex justify-between text-xs text-gray-500">
        <span>{range[0]}%</span>
        <span>{range[1]}%</span>
      </div>
    </div>
  );
};

const TestFilter = ({ onFilterChange, currentFilters }: ColumnFilterProps) => {
  const minDefault = 0;
  const maxDefault = 100;
  const [range, setRange] = useState<[number, number]>([
    currentFilters?.min !== undefined ? currentFilters.min : minDefault,
    currentFilters?.max !== undefined ? currentFilters.max : maxDefault,
  ]);

  const handleRangeChange = (newRange: [number, number]) => {
    setRange(newRange);
    onFilterChange('test', {
      min: newRange[0] !== minDefault ? newRange[0] : undefined,
      max: newRange[1] !== maxDefault ? newRange[1] : undefined,
    });
  };

  return (
    <div className="space-y-3">
      <div className="text-xs font-semibold text-gray-700 mb-2">Тест (%)</div>
      <RangeSlider
        min={minDefault}
        max={maxDefault}
        step={1}
        value={range}
        onChange={handleRangeChange}
      />
      <div className="flex justify-between text-xs text-gray-500">
        <span>{range[0]}%</span>
        <span>{range[1]}%</span>
      </div>
    </div>
  );
};

interface CoverLetterModalProps {
  isOpen: boolean;
  onClose: () => void;
  coverLetter: string;
  candidateName: string;
}

const CoverLetterModal = ({ isOpen, onClose, coverLetter, candidateName }: CoverLetterModalProps) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Сопроводительное письмо: ${candidateName}`}>
      <div className="px-6 py-4">
        <p className="whitespace-pre-wrap text-gray-700 leading-relaxed">{coverLetter}</p>
      </div>
    </Modal>
  );
};

interface CommentModalProps {
  isOpen: boolean;
  onClose: () => void;
  comment: string;
  candidateName: string;
}

const CommentModal = ({ isOpen, onClose, comment, candidateName }: CommentModalProps) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Комментарий: ${candidateName}`}>
      <div className="px-6 py-4">
        <p className="whitespace-pre-wrap text-gray-700 leading-relaxed">{comment}</p>
      </div>
    </Modal>
  );
};

const formatSalary = (salary: { mode: string; from?: number; to?: number; currency: string }) => {
  if (!salary.from && !salary.to) return 'Не указано';
  
  const mode = salary.mode === 'gross' ? 'до вычета налогов' : 'на руки';
  const range = salary.from && salary.to 
    ? `${salary.from.toLocaleString('ru-RU')} - ${salary.to.toLocaleString('ru-RU')}`
    : salary.from 
    ? `от ${salary.from.toLocaleString('ru-RU')}`
    : `до ${salary.to!.toLocaleString('ru-RU')}`;
  
  return `${range} ${salary.currency} (${mode})`;
};

const formatEmploymentType = (type: string) => {
  const types: Record<string, string> = {
    'full-time': 'Полная занятость',
    'part-time': 'Частичная занятость',
    'project': 'Проектная работа',
    'internship': 'Стажировка',
  };
  return types[type] || type;
};

const formatEducationLevel = (level: string) => {
  const levels: Record<string, string> = {
    'secondary': 'Среднее',
    'vocational': 'Среднее специальное',
    'bachelor': 'Бакалавр',
    'master': 'Магистр',
    'phd': 'Кандидат наук',
  };
  return levels[level] || level;
};

const formatLanguageProficiency = (proficiency: string) => {
  const proficiencies: Record<string, string> = {
    'basic': 'Начальный',
    'intermediate': 'Средний',
    'advanced': 'Продвинутый',
  };
  return proficiencies[proficiency] || proficiency;
};

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  resumeId: string | null;
  candidateName: string;
}

const ResumeModal = ({ isOpen, onClose, resumeId, candidateName }: ResumeModalProps) => {
  const { data: resume, isLoading, error } = useResume(resumeId || '');
  const { data: languages } = useVacancyLanguages();

  const getLanguageName = (languageId: string) => {
    const language = languages?.find((lang) => lang.id === languageId);
    return language?.label || languageId;
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Резюме: ${candidateName}`}>
      <div className="px-6 py-4">
        {isLoading && (
          <div className="text-center py-8 text-gray-500">Загрузка резюме...</div>
        )}
        
        {error && (
          <div className="text-center py-8 text-red-600">
            Ошибка загрузки резюме: {error instanceof Error ? error.message : String(error)}
          </div>
        )}
        
        {!isLoading && !error && resume && (
          <div className="space-y-6">
            {/* Personal Information */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-gray-900">Личная информация</h3>
              <div className="space-y-2">
                <div>
                  <label className="text-sm font-medium text-gray-700">Должность</label>
                  <p className="text-gray-900">{resume.positionTitle || 'Не указано'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Телефон</label>
                  <p className="text-gray-900">{resume.phone || 'Не указано'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Email</label>
                  <p className="text-gray-900">{resume.email || 'Не указано'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Гражданство</label>
                  <p className="text-gray-900">{resume.citizenship || 'Не указано'}</p>
                </div>
              </div>
            </div>

            {/* About */}
            {resume.about && (
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-gray-900">О себе</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{resume.about}</p>
              </div>
            )}

            {/* Salary and Employment */}
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-gray-900">Условия работы</h3>
              <div className="space-y-2">
                <div>
                  <label className="text-sm font-medium text-gray-700">Желаемая зарплата</label>
                  <p className="text-gray-900">{formatSalary(resume.salary)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Тип занятости</label>
                  <p className="text-gray-900">{formatEmploymentType(resume.employmentType)}</p>
                </div>
              </div>
            </div>

            {/* Skills */}
            {resume.skills && resume.skills.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-gray-900">Навыки</h3>
                <div className="flex flex-wrap gap-2">
                  {resume.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Education */}
            {resume.education && (
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-gray-900">Образование</h3>
                <div className="space-y-2">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Уровень образования</label>
                    <p className="text-gray-900">{formatEducationLevel(resume.education.level)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Учебное заведение</label>
                    <p className="text-gray-900">{resume.education.institution || 'Не указано'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Факультет</label>
                    <p className="text-gray-900">{resume.education.faculty || 'Не указано'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Специальность</label>
                    <p className="text-gray-900">{resume.education.specialization || 'Не указано'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Год окончания</label>
                    <p className="text-gray-900">{resume.education.graduationYear || 'Не указано'}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Languages */}
            {resume.languages && resume.languages.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-gray-900">Языки</h3>
                <div className="space-y-2">
                  {resume.languages.map((lang) => (
                    <div key={lang.id} className="flex items-center justify-between">
                      <span className="text-gray-900">{getLanguageName(lang.languageId)}</span>
                      <span className="text-gray-600">{formatLanguageProficiency(lang.proficiency)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Work Experience */}
            {resume.experiences && resume.experiences.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-gray-900">Опыт работы</h3>
                <div className="space-y-4">
                  {resume.experiences.map((exp) => (
                    <div key={exp.id} className="border-l-2 border-blue-500 pl-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="text-base font-semibold text-gray-900">{exp.position}</h4>
                          <p className="text-gray-700">{exp.companyName}</p>
                          <p className="text-sm text-gray-500">{exp.city}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-600">
                            {formatDate(exp.startDate)} - {exp.isCurrentJob ? 'по настоящее время' : formatDate(exp.endDate)}
                          </p>
                        </div>
                      </div>
                      {exp.description && (
                        <p className="text-gray-700 mt-2 whitespace-pre-wrap text-sm">{exp.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};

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

const CandidateRow = ({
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
      <td className="px-4 py-2 text-xs font-medium text-gray-900" onClick={handleCellClick}>{candidate.overallScore}%</td>
      <td className="px-4 py-2 text-xs text-gray-700" onClick={handleCellClick}>{candidate.matchScore}%</td>
      <td className="px-4 py-2">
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
      </td>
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
  );
};

export const ManagerVacancyCandidatesPage = () => {
  const { id: vacancyId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [coverLetterModal, setCoverLetterModal] = useState<{
    isOpen: boolean;
    candidateId: string;
    coverLetter: string;
    candidateName: string;
  }>({
    isOpen: false,
    candidateId: '',
    coverLetter: '',
    candidateName: '',
  });

  const [commentModal, setCommentModal] = useState<{
    isOpen: boolean;
    candidateId: string;
    comment: string;
    candidateName: string;
  }>({
    isOpen: false,
    candidateId: '',
    comment: '',
    candidateName: '',
  });

  const [resumeModal, setResumeModal] = useState<{
    isOpen: boolean;
    resumeId: string | null;
    candidateName: string;
  }>({
    isOpen: false,
    resumeId: null,
    candidateName: '',
  });

  const [filters, setFilters] = useState<Record<string, any>>({});
  const [openFilter, setOpenFilter] = useState<{ column: string; position: { top: number; left: number } } | null>(null);
  const filterButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [favoriteCandidates, setFavoriteCandidates] = useState<Set<string>>(new Set());

  const { data: allVacancies } = useManagerVacancies('active');
  const archivedVacancies = useManagerVacancies('archived');
  const vacancy =
    allVacancies?.find((v) => v.id === vacancyId) ||
    archivedVacancies.data?.find((v) => v.id === vacancyId);

  const { data: summary, isLoading: isLoadingSummary } = useVacancySummary(vacancyId || '');
  const { data: candidates, isLoading: isLoadingCandidates, error: candidatesError } = useRankedCandidates(vacancyId ?? '');
  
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
  

  const archiveVacancyMutation = useArchiveManagerVacancy();
  const closeVacancyMutation = useCloseManagerVacancy();
  const inviteMutation = useInviteCandidate();
  const rejectMutation = useRejectCandidate();
  const archiveCandidateMutation = useArchiveCandidate();

  const handleArchiveVacancy = () => {
    if (vacancyId) {
      archiveVacancyMutation.mutate(vacancyId);
    }
  };

  const handleCopyTestLink = async () => {
    if (!vacancyId) return;
    
    // Генерируем гостевую ссылку
    const guestTestLink = `${window.location.origin}/guest-test/${vacancyId}`;
    
    if (!navigator?.clipboard) {
      alert(`Ссылка на тест:\n${guestTestLink}`);
      return;
    }
    
    try {
      await navigator.clipboard.writeText(guestTestLink);
      showToast('Ссылка на тест скопирована в буфер обмена', 'success');
    } catch (error) {
      showToast('Не удалось скопировать ссылку', 'error');
    }
  };

  const handleShowCoverLetter = (candidateId: string, coverLetter: string, name: string) => {
    setCoverLetterModal({
      isOpen: true,
      candidateId,
      coverLetter,
      candidateName: name,
    });
  };

  const handleCloseCoverLetterModal = () => {
    setCoverLetterModal({
      isOpen: false,
      candidateId: '',
      coverLetter: '',
      candidateName: '',
    });
  };

  const handleShowComment = (candidateId: string, comment: string, name: string) => {
    setCommentModal({
      isOpen: true,
      candidateId,
      comment,
      candidateName: name,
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

  const handleOpenResume = (candidateId: string) => {
    const candidate = candidates?.find((c) => c.id === candidateId);
    
    if (candidate?.resumeId) {
      setResumeModal({
        isOpen: true,
        resumeId: String(candidate.resumeId),
        candidateName: candidate.fullName,
      });
    }
  };

  const handleCloseResumeModal = () => {
    setResumeModal({
      isOpen: false,
      resumeId: null,
      candidateName: '',
    });
  };

  const handleToggleFavorite = (candidateId: string, isFavorite: boolean) => {
    setFavoriteCandidates((prev) => {
      const newSet = new Set(prev);
      if (isFavorite) {
        newSet.add(candidateId);
      } else {
        newSet.delete(candidateId);
      }
      return newSet;
    });
    // TODO: Implement API call to update favorite status
  };

  const handleCloseVacancy = () => {
    if (vacancyId) {
      closeVacancyMutation.mutate(vacancyId);
    }
  };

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

  const handleFilterChange = (columnKey: string, filterData: any) => {
    setFilters((prev) => ({
      ...prev,
      [columnKey]: filterData,
    }));
  };

  const filteredCandidates = candidates?.filter((candidate) => {
    // Experience filter
    if (filters.experience?.min !== undefined || filters.experience?.max !== undefined) {
      const years = candidate.experienceYears;
      if (years === null) return false;

      const min = filters.experience.min;
      const max = filters.experience.max;

      if (min !== undefined && years < min) return false;
      if (max !== undefined && years > max) return false;
    }

    // Match filter
    if (filters.match?.min !== undefined || filters.match?.max !== undefined) {
      const score = candidate.overallScore;
      const min = filters.match.min;
      const max = filters.match.max;

      if (min !== undefined && score < min) return false;
      if (max !== undefined && score > max) return false;
    }

    // Skills filter (using matchScore percentage)
    if (filters.skills?.min !== undefined || filters.skills?.max !== undefined) {
      const score = candidate.matchScore;
      const min = filters.skills.min;
      const max = filters.skills.max;

      if (min !== undefined && score < min) return false;
      if (max !== undefined && score > max) return false;
    }

    // Test filter (using percentage score)
    if (filters.test?.min !== undefined || filters.test?.max !== undefined) {
      const testScore = candidate.testScore;
      if (testScore === null || testScore === undefined) return false;

      const percentage = (testScore.earned / testScore.total) * 100;
      const min = filters.test.min;
      const max = filters.test.max;

      if (min !== undefined && percentage < min) return false;
      if (max !== undefined && percentage > max) return false;
    }

    return true;
  }) || [];

  // Sort candidates: favorites first, then by overallScore descending
  const sortedCandidates = [...filteredCandidates].sort((a, b) => {
    const aIsFavorite = favoriteCandidates.has(a.id);
    const bIsFavorite = favoriteCandidates.has(b.id);
    
    // Favorites first
    if (aIsFavorite && !bIsFavorite) return -1;
    if (!aIsFavorite && bIsFavorite) return 1;
    
    // Then by overallScore descending
    return b.overallScore - a.overallScore;
  });

  if (!vacancyId) {
    return (
      <div className="p-6 text-center text-red-600">Ошибка: ID вакансии не указан</div>
    );
  }

  const expirationText = 'Бессрочно';

  return (
    <div className="space-y-6">
      {/* Vacancy Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold text-gray-900">{vacancy?.title || 'Загрузка...'}</h1>
                <span
                  className={cn(
                    'px-3 py-1 rounded-full text-sm font-medium',
                    vacancy?.status === 'active'
                      ? 'bg-green-100 text-green-800'
                      : vacancy?.status === 'closed'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-gray-100 text-gray-800'
                  )}
                >
                  {vacancy?.status === 'active'
                    ? 'Активна'
                    : vacancy?.status === 'closed'
                      ? 'Закрыта'
                      : 'В архиве'}
                </span>
              </div>
              <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                {vacancy && (
                  <>
                    {vacancy.publicationDate && (
                      <span>Дата публикации: {formatDate(vacancy.publicationDate)}</span>
                    )}
                    <span>{expirationText}</span>
                  </>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {vacancy?.status === 'active' && (
                <>
                  <Button variant="outline" size="sm" onClick={handleArchiveVacancy}>
                    В архив
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleCloseVacancy}>
                    Закрыть вакансию
                  </Button>
                </>
              )}
              <Button variant="outline" size="sm" onClick={handleCopyTestLink}>
                Ссылка на тест
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Metrics Block */}
      {isLoadingSummary ? (
        <div className="text-center py-8 text-gray-500">Загрузка метрик...</div>
      ) : summary ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Card>
            <CardContent className="p-4">
              <div className="text-sm text-gray-600 mb-1">Просмотры</div>
              <div className="text-2xl font-bold text-gray-900">{summary.viewsCount}</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-sm text-gray-600 mb-1">Отклики</div>
              <div className="text-2xl font-bold text-gray-900">{summary.responsesCount}</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-sm text-gray-600 mb-1">Завершили тест</div>
              <div className="text-2xl font-bold text-gray-900">{summary.completedTestCount}</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-sm text-gray-600 mb-1">Успешно прошли тест</div>
              <div className="text-2xl font-bold text-gray-900">{summary.passedTestCount}</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-sm text-gray-600 mb-1">Средний score теста</div>
              <div className="text-2xl font-bold text-gray-900">
                {summary.averageTestScore !== null
                  ? summary.averageTestScore.toFixed(1)
                  : '—'}
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* Ranked Candidates List */}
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
                    <th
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
                    </th>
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
