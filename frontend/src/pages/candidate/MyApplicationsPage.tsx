import { useState, useMemo } from 'react';
// import { Card } from '@shared/ui/Card';
import { Button } from '@shared/ui/Button';
import { RecommendationsBlock } from '@widgets/recommendations-block';
import { ResponseCard } from '@widgets/response-card';
import { useApplications, useUpdateApplicationStatus } from '@entities/application';
import type { ApplicationStatus } from '@entities/application';
import { cn } from '@shared/lib';

type TabType = 'all' | 'invitation' | 'rejected' | 'archived';

const tabs: { id: TabType; label: string; status?: ApplicationStatus }[] = [
  { id: 'all', label: 'Все' },
  { id: 'invitation', label: 'Приглашения', status: 'invitation' },
  { id: 'rejected', label: 'Отказ', status: 'rejected' },
  { id: 'archived', label: 'Архив', status: 'archived' },
];

export const MyApplicationsPage = () => {
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const { data: applications, isLoading, error, refetch } = useApplications();
  const updateStatusMutation = useUpdateApplicationStatus();
  const [successMessage, setSuccessMessage] = useState('');

  // Filter applications based on active tab
  const filteredApplications = useMemo(() => {
    if (!applications) return [];

    if (activeTab === 'all') {
      return applications;
    }

    const tab = tabs.find((t) => t.id === activeTab);
    if (!tab?.status) return applications;

    return applications.filter((app) => app.status === tab.status);
  }, [applications, activeTab]);

  const handleArchive = async (applicationId: string) => {
    try {
      await updateStatusMutation.mutateAsync({
        applicationId,
        status: 'archived',
      });
      setSuccessMessage('Отклик перемещен в архив');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.log(error)

    }
  };

  const handleDecline = async (applicationId: string) => {
    try {
      await updateStatusMutation.mutateAsync({
        applicationId,
        status: 'rejected',
      });
      setSuccessMessage('Приглашение отклонено');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.log(error)
    }
  };

  const handleAccept = async (applicationId: string) => {
    try {
      await updateStatusMutation.mutateAsync({
        applicationId,
        status: 'accepted',
      });
      setSuccessMessage('Приглашение принято!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.log(error)

    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-6">
      {/* Left Column - Side Cards (1/3) */}
      <div className="space-y-4">
        <RecommendationsBlock />
      </div>

      {/* Right Column - Main Content (2/3) */}
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Мои отклики</h1>

        {successMessage && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-600">{successMessage}</p>
          </div>
        )}

        {/* Tabs */}
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors',
                activeTab === tab.id
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Applications List */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-48 bg-gray-200 animate-pulse rounded-lg"
                aria-label="Loading application"
              />
            ))}
          </div>
        ) : error ? (
          <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 mb-4">Произошла ошибка при загрузке откликов</p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Попробовать снова
            </Button>
          </div>
        ) : !filteredApplications || filteredApplications.length === 0 ? (
          <div className="p-6 bg-gray-50 rounded-lg text-center">
            <p className="text-gray-600">
              {activeTab === 'all'
                ? 'У вас пока нет откликов'
                : `Нет откликов в категории "${tabs.find((t) => t.id === activeTab)?.label}"`}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredApplications.map((application) => (
              <ResponseCard
                key={application.id}
                application={application}
                onArchive={handleArchive}
                onDecline={handleDecline}
                onAccept={handleAccept}
                isUpdating={updateStatusMutation.isPending}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
