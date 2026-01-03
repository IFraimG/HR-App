import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  type ManagerVacancy,
  type ManagerVacancyStatus,
  useArchiveManagerVacancy,
  useRestoreManagerVacancy,
  useManagerVacancies,
} from '@entities/vacancy';
import { Button } from '@shared/ui/Button';
import { cn } from '@shared/lib/utils';
import { useToast } from '@shared/ui/Toast';

const STATUS_TABS: { label: string; value: ManagerVacancyStatus }[] = [
  { label: 'Активные', value: 'active' },
  { label: 'В архиве', value: 'archived' },
];

export const ManagerVacanciesPage = () => {
  const [status, setStatus] = useState<ManagerVacancyStatus>('active');
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useManagerVacancies(status);
  const archiveMutation = useArchiveManagerVacancy();
  const restoreMutation = useRestoreManagerVacancy();
  const { showToast } = useToast();

  const vacancies = useMemo(() => data ?? [], [data]);

  const handleSelectStatus = (nextStatus: ManagerVacancyStatus) => {
    if (nextStatus === status) {
      return;
    }
    setStatus(nextStatus);
  };

  const handleOpenCandidates = (vacancyId: string) => {
    navigate(`/manager/vacancies/${vacancyId}/candidates`);
  };

  const handleEditVacancy = (vacancyId: string) => {
    navigate(`/manager/vacancies/${vacancyId}/edit`);
  };

  const handleVacancyTitleKeyDown = (
    event: React.KeyboardEvent<HTMLElement>,
    vacancyId: string
  ) => {
    if (event.target !== event.currentTarget) {
      return;
    }
    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }
    event.preventDefault();
    handleOpenCandidates(vacancyId);
  };

  const handleCopyTestLink = async (vacancy: ManagerVacancy) => {
    // Генерируем гостевую ссылку
    const guestTestLink = `${window.location.origin}/guest-test/${vacancy.id}`;
    
    if (!navigator?.clipboard) {
      alert(`Ссылка на тест:\n${guestTestLink}`);
      return;
    }
    
    await navigator.clipboard.writeText(guestTestLink);
    showToast('Ссылка на тест скопирована в буфер обмена', 'success');
  };

  const handleArchiveVacancy = (vacancyId: string) => {
    archiveMutation.mutate(vacancyId);
  };

  const handleRestoreVacancy = (vacancyId: string) => {
    restoreMutation.mutate(vacancyId);
  };

  const renderTableContent = () => {
    if (isLoading) {
      return (
        <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-gray-500">
          Загружаем вакансии...
        </div>
      );
    }

    if (isError) {
      return (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="mb-3 text-red-700">Не удалось загрузить вакансии.</p>
          <Button variant="secondary" onClick={() => refetch()}>
            Попробовать снова
          </Button>
        </div>
      );
    }

    if (!vacancies.length) {
      return (
        <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-gray-500">
          {status === 'active'
            ? 'Нет активных вакансий.'
            : 'Архив пока пуст.'}
        </div>
      );
    }

    return (
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase text-gray-500">
                Вакансия
              </th>
              <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase text-gray-500">
                Просмотры
              </th>
              <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase text-gray-500">
                Отклики
              </th>
              <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase text-gray-500">
                Истекает
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {vacancies.map((vacancy) => (
              <tr
                key={vacancy.id}
                className="cursor-pointer hover:bg-gray-50 focus-within:bg-gray-50"
                onClick={() => handleOpenCandidates(vacancy.id)}
                onKeyDown={(event) => handleVacancyTitleKeyDown(event, vacancy.id)}
                tabIndex={0}
                role="button"
                aria-label={`Открыть кандидатов для вакансии ${vacancy.title}`}
              >
                <td className="px-6 py-4">
                  <p className="mb-2 text-base font-semibold text-gray-900">{vacancy.title}</p>
                  <div className="flex flex-wrap gap-x-4 text-sm text-blue-600">
                    <button
                      type="button"
                      className="transition hover:underline focus-visible:underline"
                      onClick={(event) => {
                        event.stopPropagation();
                        handleEditVacancy(vacancy.id);
                      }}
                      onKeyDown={(event) => event.stopPropagation()}
                    >
                      Редактировать
                    </button>
                    <button
                      type="button"
                      className="transition hover:underline focus-visible:underline"
                      onClick={(event) => {
                        event.stopPropagation();
                        handleOpenCandidates(vacancy.id);
                      }}
                      onKeyDown={(event) => event.stopPropagation()}
                    >
                      Кандидаты
                    </button>
                    <button
                      type="button"
                      className="transition hover:underline focus-visible:underline"
                      onClick={(event) => {
                        event.stopPropagation();
                        handleCopyTestLink(vacancy);
                      }}
                      onKeyDown={(event) => event.stopPropagation()}
                    >
                      Ссылка на тест
                    </button>
                    {vacancy.status === 'active' && (
                      <button
                        type="button"
                        className="transition hover:underline focus-visible:underline"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleArchiveVacancy(vacancy.id);
                        }}
                        onKeyDown={(event) => event.stopPropagation()}
                        disabled={archiveMutation.isPending}
                      >
                        В архив
                      </button>
                    )}
                    {vacancy.status === 'archived' && (
                      <button
                        type="button"
                        className="transition hover:underline focus-visible:underline"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleRestoreVacancy(vacancy.id);
                        }}
                        onKeyDown={(event) => event.stopPropagation()}
                        disabled={restoreMutation.isPending}
                      >
                        Вернуть из архива
                      </button>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">{vacancy.viewsCount}</td>
                <td className="px-6 py-4 text-sm text-gray-700">{vacancy.responsesCount}</td>
                <td className="px-6 py-4 text-sm text-gray-700">Бессрочно</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Мои вакансии</h1>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-full bg-gray-100 p-1">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              aria-label={`Показать ${tab.label.toLowerCase()} вакансии`}
              className={cn(
                'rounded-full px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                tab.value === status ? 'bg-white text-gray-900 shadow' : 'text-gray-600'
              )}
              onClick={() => handleSelectStatus(tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <Link to="/manager/vacancies/new" className="sm:ml-auto">
          <Button className="w-full sm:w-auto">Создать вакансию</Button>
        </Link>
      </div>

      {renderTableContent()}
    </div>
  );
};

