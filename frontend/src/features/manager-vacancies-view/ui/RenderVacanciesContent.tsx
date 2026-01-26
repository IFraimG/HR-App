import { ManagerVacancy, ManagerVacancyStatus, useArchiveManagerVacancy, useManagerVacancies, useRestoreManagerVacancy } from "@entities/vacancy";
import { copyTextToBuffer } from "@shared/lib";
import { Button } from "@shared/ui/Button";
import { useToast } from "@shared/ui/Toast";
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { RenderVacanciesTableHead } from "./RenderVacanciesTableHead";

interface RenderVacanciesContentProps {
    status: ManagerVacancyStatus
    openImportResumeModal: () => void
}

export const RenderVacanciesContent = ({ status, openImportResumeModal }: RenderVacanciesContentProps) => {
    const navigate = useNavigate();
    const { data, isLoading, isError, refetch } = useManagerVacancies(status);
    const archiveMutation = useArchiveManagerVacancy();
    const restoreMutation = useRestoreManagerVacancy();
    // const { showToast } = useToast();

    const vacancies = useMemo(() => data ?? [], [data]);


    const handleOpenCandidates = (vacancyId: string) => {
        navigate(`/manager/vacancies/${vacancyId}/candidates`);
    };

    const handleEditVacancy = (vacancyId: string) => {
        navigate(`/manager/vacancies/${vacancyId}/edit`);
    };

    const handleVacancyTitleKeyDown = (event: React.KeyboardEvent<HTMLElement>, vacancyId: string) => {
        if (event.target !== event.currentTarget) {
          return;
        }
        if (event.key !== 'Enter' && event.key !== ' ') {
          return;
        }
        event.preventDefault();
        handleOpenCandidates(vacancyId);
    };

    // const handleCopyTestLink = async (vacancy: ManagerVacancy) => {
    //     // Генерируем гостевую ссылку
    //     const guestTestLink = `${window.location.origin}/guest-test/${vacancy.id}`;
        
    //     const isSuccess = await copyTextToBuffer(guestTestLink)
        
    //     if (!isSuccess) return
    //     showToast('Ссылка на тест скопирована в буфер обмена', 'success');
    //   };

    const handleArchiveVacancy = (vacancyId: string) => {
        archiveMutation.mutate(vacancyId);
    }
    
    const handleRestoreVacancy = (vacancyId: string) => {
        restoreMutation.mutate(vacancyId);
    }

    const openModal = (event: React.MouseEvent<HTMLButtonElement>, vacancyId: string) => {
      event.stopPropagation()
      navigate({ search: `?file_vacancy_id=${vacancyId}` })
      openImportResumeModal()
    }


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
          <RenderVacanciesTableHead />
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
                    {/* <button
                      type="button"
                      className="transition hover:underline focus-visible:underline"
                      onClick={(event) => {
                        event.stopPropagation();
                        handleCopyTestLink(vacancy);
                      }}
                      onKeyDown={(event) => event.stopPropagation()}
                    >
                      Ссылка на тест
                    </button> */}
                    {vacancy.status === 'active' && (
                      <>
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
                      <Button className="text-sm text-nowrap" onClick={ (event) => openModal(event, vacancy.id) }>Загрузка резюме</Button>
                      </>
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
                <td className="px-6 py-4">
                  {/* <Button className="text-nowrap" onClick={ (event) => openModal(event, vacancy.id) }>Загрузка резюме</Button> */}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">{vacancy.viewsCount}</td>
                <td className="px-6 py-4 text-sm text-gray-700">{vacancy.responsesCount}</td>
                <td className="px-6 py-4 text-sm text-gray-700">Бессрочно</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
}
