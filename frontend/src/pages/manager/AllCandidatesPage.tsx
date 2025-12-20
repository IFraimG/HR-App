import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  type CandidateExperienceLevel,
  type CandidateFilters,
  type CandidateListItem,
  type CandidateWorkFormat,
  type CandidateWorkSchedule,
  useCandidates,
} from '@entities/candidate';
import { Button } from '@shared/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/ui/Card';
import { Chip } from '@shared/ui/Chip';
import { Input } from '@shared/ui/Input';
import { Select } from '@shared/ui/Select';

const pageSize = 5;

const workFormatLabels: Record<CandidateWorkFormat, string> = {
  office: 'Офис',
  remote: 'Удалёнка',
  hybrid: 'Гибрид',
};

const workFormatOptions: { value: CandidateWorkFormat; label: string }[] = [
  { value: 'office', label: workFormatLabels.office },
  { value: 'remote', label: workFormatLabels.remote },
  { value: 'hybrid', label: workFormatLabels.hybrid },
];

const workScheduleOptions: { value: CandidateWorkSchedule; label: string }[] = [
  { value: 'full_time', label: 'Полный день' },
  { value: 'part_time', label: 'Неполный день' },
  { value: 'flexible', label: 'Гибкий график' },
];

const experienceOptions: { value: CandidateExperienceLevel; label: string }[] = [
  { value: 'junior', label: 'Junior' },
  { value: 'middle', label: 'Middle' },
  { value: 'senior', label: 'Senior' },
  { value: 'lead', label: 'Lead' },
];

const getFilters = (
  search: string,
  city: string,
  workFormat: CandidateWorkFormat | '',
  workSchedule: CandidateWorkSchedule | '',
  experienceLevel: CandidateExperienceLevel | '',
  skills: string[],
  page: number
): CandidateFilters => ({
  search,
  city,
  workFormat,
  workSchedule,
  experienceLevel,
  skills,
  page,
  pageSize,
});

export const AllCandidatesPage = () => {
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [formatFilter, setFormatFilter] = useState<CandidateWorkFormat | ''>('');
  const [scheduleFilter, setScheduleFilter] = useState<CandidateWorkSchedule | ''>('');
  const [experienceFilter, setExperienceFilter] = useState<CandidateExperienceLevel | ''>('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [combinedCandidates, setCombinedCandidates] = useState<CandidateListItem[]>([]);
  const [hasMore, setHasMore] = useState(true);

  const filters = useMemo(
    () =>
      getFilters(
        appliedSearch.trim(),
        cityFilter,
        formatFilter,
        scheduleFilter,
        experienceFilter,
        selectedSkills,
        page
      ),
    [appliedSearch, cityFilter, formatFilter, scheduleFilter, experienceFilter, selectedSkills, page]
  );

  const { data, isLoading, isFetching } = useCandidates(filters);

  // Extract unique cities and skills from candidates data
  const cityOptions = useMemo(() => {
    const cities = new Set<string>();
    combinedCandidates.forEach((candidate) => {
      if (candidate.city) {
        cities.add(candidate.city);
      }
    });
    return Array.from(cities)
      .sort()
      .map((city) => ({ value: city, label: city }));
  }, [combinedCandidates]);

  const skillOptions = useMemo(() => {
    const skills = new Set<string>();
    combinedCandidates.forEach((candidate) => {
      candidate.skills.forEach((skill) => {
        if (skill) {
          skills.add(skill);
        }
      });
    });
    return Array.from(skills).sort();
  }, [combinedCandidates]);

  const filterSignature = useMemo(
    () =>
      JSON.stringify({
        search: appliedSearch.trim(),
        city: cityFilter,
        workFormat: formatFilter,
        workSchedule: scheduleFilter,
        experienceLevel: experienceFilter,
        skills: [...selectedSkills].sort(),
      }),
    [appliedSearch, cityFilter, formatFilter, scheduleFilter, experienceFilter, selectedSkills]
  );

  const lastFilterSignatureRef = useRef<string>(filterSignature);
  const lastProcessedDataRef = useRef<string>('');

  useEffect(() => {
    const signatureChanged = lastFilterSignatureRef.current !== filterSignature;
    if (signatureChanged) {
      lastFilterSignatureRef.current = filterSignature;
      setCombinedCandidates([]);
      setHasMore(true);
      lastProcessedDataRef.current = '';
    }
  }, [filterSignature]);

  useEffect(() => {
    if (!data) {
      return;
    }

    const baseItems = data.items ?? [];
    const totalCount = data.total ?? baseItems.length;
    const currentFilterSignature = lastFilterSignatureRef.current;
    const dataKey = `${data.page}-${data.total}-${baseItems.length}-${currentFilterSignature}`;

    if (lastProcessedDataRef.current === dataKey) {
      return;
    }

    lastProcessedDataRef.current = dataKey;

    if (data.page === 1) {
      setCombinedCandidates(baseItems);
      setHasMore(baseItems.length < totalCount);
      return;
    }

    if (data.page > 1) {
      setCombinedCandidates((prev) => {
        const existingIds = new Set(prev.map((candidate) => candidate.id));
        const appended = baseItems.filter((candidate) => !existingIds.has(candidate.id));
        if (appended.length === 0) {
          return prev;
        }
        const nextList = [...prev, ...appended];
        setHasMore(nextList.length < totalCount);
        return nextList;
      });
    }
  }, [data]);

  const resetPagination = useCallback(() => {
    setPage(1);
    setCombinedCandidates([]);
    setHasMore(true);
  }, []);

  const isInitialLoading = isLoading && combinedCandidates.length === 0;
  const isLoadMoreInProgress = isFetching && page > 1;

  const handleSearchSubmit = useCallback(
    (event?: React.FormEvent<HTMLFormElement>) => {
      event?.preventDefault();
      setAppliedSearch(searchInput);
      resetPagination();
    },
    [resetPagination, searchInput]
  );

  const handleSkillToggle = useCallback(
    (skill: string) => {
      setSelectedSkills((current) => {
        if (current.includes(skill)) {
          return current.filter((item) => item !== skill);
        }
        return [...current, skill];
      });
      resetPagination();
    },
    [resetPagination]
  );

  const handleResetFilters = useCallback(() => {
    setSearchInput('');
    setAppliedSearch('');
    setCityFilter('');
    setFormatFilter('');
    setScheduleFilter('');
    setExperienceFilter('');
    setSelectedSkills([]);
    resetPagination();
    setIsFiltersOpen(false);
  }, [resetPagination]);

  const handleToggleFilters = useCallback(() => {
    setIsFiltersOpen((prev) => !prev);
  }, []);

  const handleLoadMore = useCallback(() => {
    if (!hasMore || isLoadMoreInProgress) {
      return;
    }
    setPage((prev) => prev + 1);
  }, [hasMore, isLoadMoreInProgress]);

  const renderCandidateCard = (candidate: CandidateListItem) => {
    const handleOpenResume = () => {
      if (!candidate.resumeUrl) {
        return;
      }
      window.open(candidate.resumeUrl, '_blank', 'noopener,noreferrer');
    };

    return (
      <div
        key={candidate.id}
        role="group"
        className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm focus-within:ring-2 focus-within:ring-blue-500"
      >
        <button
          type="button"
          aria-label={`Открыть резюме кандидата ${candidate.fullName}`}
          onClick={handleOpenResume}
          className="flex w-full items-center justify-between gap-4 text-left"
        >
          <div>
            <p className="text-lg font-semibold text-gray-900">{candidate.fullName}</p>
            <p className="text-sm text-gray-600">{candidate.position}</p>
          </div>
          <Chip variant="primary" size="md">
            {workFormatLabels[candidate.workFormat]}
          </Chip>
        </button>
        <div className="mt-3 text-sm text-gray-600">
          <span className="font-medium">Город: </span>
          {candidate.city}
        </div>
        <div className="mt-1 text-sm text-gray-600">
          <span className="font-medium">График: </span>
          {
            workScheduleOptions.find((option) => option.value === candidate.workSchedule)
              ?.label
          }
        </div>
        <div className="mt-1 text-sm text-gray-600">
          <span className="font-medium">Опыт: </span>
          {experienceOptions.find((option) => option.value === candidate.experienceLevel)?.label}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {candidate.skills.slice(0, 4).map((skill) => (
            <Chip key={skill} size="sm">
              {skill}
            </Chip>
          ))}
        </div>
        <div className="mt-4">
          <Button variant="primary" className="w-full">
            Добавить для анализа
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <form className="flex flex-col gap-4 md:flex-row" onSubmit={handleSearchSubmit}>
            <Input
              aria-label="Поиск кандидатов"
              placeholder="Поиск кандидатов"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
            <Button
              type="button"
              variant="ghost"
              aria-label="Открыть фильтры"
              className="h-10 w-10 rounded-full border border-gray-200 p-0 text-gray-600 hover:text-gray-900 md:w-10"
              onClick={handleToggleFilters}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 5h18M6 12h12M10 19h4"
                />
              </svg>
            </Button>
            <Button type="submit" variant="primary" className="md:w-auto">
              Найти
            </Button>
          </form>
          {isFiltersOpen && (
            <div className="mt-6 space-y-6 rounded-xl border border-gray-100 bg-gray-50 p-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Select
                  label="Город"
                  value={cityFilter}
                  onChange={(event) => {
                    setCityFilter(event.target.value);
                    resetPagination();
                  }}
                  options={cityOptions}
                />
                <Select
                  label="Формат работы"
                  value={formatFilter}
                  onChange={(event) => {
                    setFormatFilter(event.target.value as CandidateWorkFormat | '');
                    resetPagination();
                  }}
                  options={workFormatOptions}
                />
                <Select
                  label="График работы"
                  value={scheduleFilter}
                  onChange={(event) => {
                    setScheduleFilter(event.target.value as CandidateWorkSchedule | '');
                    resetPagination();
                  }}
                  options={workScheduleOptions}
                />
                <Select
                  label="Опыт работы"
                  value={experienceFilter}
                  onChange={(event) => {
                    setExperienceFilter(event.target.value as CandidateExperienceLevel | '');
                    resetPagination();
                  }}
                  options={experienceOptions}
                />
              </div>
              <div>
                <p className="mb-3 text-sm font-medium text-gray-700">Навыки</p>
                <div className="flex flex-wrap gap-2">
                  {skillOptions.map((skill) => {
                    const isSelected = selectedSkills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        aria-pressed={isSelected}
                        aria-label={`Навык ${skill}`}
                        tabIndex={0}
                        onClick={() => handleSkillToggle(skill)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            handleSkillToggle(skill);
                          }
                        }}
                        className={`rounded-full px-3 py-1 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          isSelected
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                        }`}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button variant="outline" onClick={handleResetFilters}>
                  Сбросить фильтры
                </Button>
                <Button variant="primary" type="button" onClick={() => setIsFiltersOpen(false)}>
                  Применить
                </Button>
              </div>
            </div>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Кандидаты</CardTitle>
          </CardHeader>

          {combinedCandidates.length > 0 && hasMore && (
            <CardContent className="border-t border-gray-100 pt-6">
              <Button
                variant="outline"
                className="w-full"
                onClick={handleLoadMore}
                isLoading={isLoadMoreInProgress}
                disabled={isLoadMoreInProgress}
              >
                Загрузить больше
              </Button>
            </CardContent>
          )}
        </Card>
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <p className="text-sm text-gray-700 leading-relaxed">
              Нам очень приятно, что вы исследуете платформу и решили перейти на эту страницу. Однако, чтобы не нагружать вас ручным поиском сотрудников, мы реализовали ИИ-обработку в специализированном разделе "Кандидаты" внутри каждой вакансии.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

