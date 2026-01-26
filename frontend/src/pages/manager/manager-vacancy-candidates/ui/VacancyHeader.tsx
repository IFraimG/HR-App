import { ManagerVacancy, useArchiveManagerVacancy, useCloseManagerVacancy } from "@entities/vacancy"
import { formatDateInTwoDigitDay } from "@shared/lib"
import { cn } from "@shared/lib"
import { Button } from "@shared/ui/Button"
import { Card, CardContent } from "@shared/ui/Card"
// import { useToast } from "@shared/ui/Toast"

interface VacancyHeaderProps {
    vacancy: ManagerVacancy | undefined
    vacancyId: string
}


export const VacancyHeader = ({ vacancy, vacancyId }: VacancyHeaderProps) => {
    const archiveVacancyMutation = useArchiveManagerVacancy();
    const closeVacancyMutation = useCloseManagerVacancy()
    // const { showToast } = useToast();

    const handleArchiveVacancy = () => {
        if (vacancyId) {
          archiveVacancyMutation.mutate(vacancyId);
        }
    }

    const handleCloseVacancy = () => {
        if (vacancyId) {
          closeVacancyMutation.mutate(vacancyId);
        }
    }

    // const handleCopyTestLink = async () => {
    //     if (!vacancyId) return;
        
    //     // Генерируем гостевую ссылку
    //     const guestTestLink = `${window.location.origin}/guest-test/${vacancyId}`;
        
    //     if (!navigator?.clipboard) {
    //       alert(`Ссылка на тест:\n${guestTestLink}`);
    //       return;
    //     }
        
    //     try {
    //       await navigator.clipboard.writeText(guestTestLink);
    //       showToast('Ссылка на тест скопирована в буфер обмена', 'success');
    //     } catch (error) {
    //       showToast('Не удалось скопировать ссылку', 'error');
    //     }
    // }

    const expirationText = 'Бессрочно';
    return (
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
                        <span>Дата публикации: {formatDateInTwoDigitDay(vacancy.publicationDate)}</span>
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
                {/* <Button variant="outline" size="sm" onClick={handleCopyTestLink}>
                    Ссылка на тест
                </Button> */}
                </div>
            </div>
            </CardContent>
        </Card>
    )
}