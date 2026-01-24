import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  type ManagerVacancyStatus,
} from '@entities/vacancy';
import { Button } from '@shared/ui/Button';
import { cn } from '@shared/lib';
import { RenderVacanciesContent } from '@features/manager-vacancies-view';
import { WorkAiDocsModal } from '@widgets/workai-modal';
import { ImportResumeModal } from '@widgets/import-resume-modal';

const STATUS_TABS: { label: string; value: ManagerVacancyStatus }[] = [
  { label: 'Активные', value: 'active' },
  { label: 'В архиве', value: 'archived' },
];

export const ManagerVacanciesPage = () => {
  const [_, setSearchParams] = useSearchParams()
  const [status, setStatus] = useState<ManagerVacancyStatus>('active');
  const [isOpenModalAi, setOpenModalAi] = useState<boolean>(false)

  const [importResumeModal, setImportResumeModal] = useState<boolean>(false)

  const handleSelectStatus = (nextStatus: ManagerVacancyStatus) => {
    if (nextStatus === status) {
      return;
    }
    setStatus(nextStatus);
  };

  const closeImportResumeModal = () => {
    setSearchParams({ search: "" })
    setImportResumeModal(false)
  }

  const openModalWorkAiInfo = () => setOpenModalAi(true)

  return (
    <>
    <ImportResumeModal
      isOpen={ importResumeModal } 
      onClose={closeImportResumeModal} 
    />
    <WorkAiDocsModal 
      isOpen={isOpenModalAi} 
      closeModal={() => setOpenModalAi(false) }  
    />
    <div className="space-y-6">
      <div className="flex gap-5">
        <h1 className="text-3xl font-bold text-gray-900">Мои вакансии</h1>
        <Button onClick={openModalWorkAiInfo}>Как работает ИИ?</Button>
      </div>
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

      <RenderVacanciesContent status={ status } openImportResumeModal={() => setImportResumeModal(true)} />
    </div>
    </>
  );
};

