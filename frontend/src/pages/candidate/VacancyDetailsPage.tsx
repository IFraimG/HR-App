import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@shared/ui/Card';
import { Button } from '@shared/ui/Button';
import { IconButton } from '@shared/ui/IconButton';
import { OrganizationCard } from '@widgets/organization-card';
import { useVacancy } from '@entities/vacancy/model/useVacancy';
import { useRecommendedVacancies } from '@entities/vacancy';
import { useToggleFavorite } from '@entities/vacancy/model/useVacancies';

const formatDate = (dateString?: string) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const VacancyDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: vacancy, isLoading, error } = useVacancy(id || '');
  const {
    // data: recommendedVacancies,
    // isLoading: isLoadingRecommended,
  } = useRecommendedVacancies();
  const toggleFavoriteMutation = useToggleFavorite();

  const handleToggleFavorite = (vacancyId: string) => {
    toggleFavoriteMutation.mutate(vacancyId);
  };

  const handleTakeTest = () => {
    if (id) {
      navigate(`/candidate/tests/${id}`);
    }
  };

  const handleOrganizationClick = () => {
    if (vacancy?.organization?.id) {
      navigate(`/organizations/${vacancy.organization.id}`);
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
        <div className="space-y-6">
          <div className="h-32 bg-gray-200 animate-pulse rounded-lg" />
          <div className="h-64 bg-gray-200 animate-pulse rounded-lg" />
          <div className="h-32 bg-gray-200 animate-pulse rounded-lg" />
          <div className="h-64 bg-gray-200 animate-pulse rounded-lg" />
        </div>
        <div className="space-y-6">
          <div className="h-48 bg-gray-200 animate-pulse rounded-lg" />
          <div className="h-64 bg-gray-200 animate-pulse rounded-lg" />
        </div>
      </div>
    );
  }

  if (error || !vacancy) {
    return (
      <div className="p-6 bg-color-5/10 border border-color-5 rounded-lg">
        <p className="text-color-5 mb-4">Произошла ошибка при загрузке вакансии</p>
        <Button onClick={() => navigate('/candidate/vacancies')} variant="outline">
          Вернуться к списку вакансий
        </Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
      {/* Left Column - Vacancy Details */}
      <div className="space-y-6">
        {/* Block 1: Header info & actions */}
        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{vacancy.title}</h1>
                  {vacancy.organizationName && (
                    <button
                      onClick={handleOrganizationClick}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleOrganizationClick();
                        }
                      }}
                      className="text-lg text-color-1 hover:text-color-1/80 hover:underline cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-color-1/20 rounded"
                      tabIndex={0}
                      aria-label={`Перейти на страницу компании ${vacancy.organizationName}`}
                    >
                      {vacancy.organizationName}
                    </button>
                  )}
                  {vacancy.salaryInfo && (vacancy.salaryInfo.from > 0 || vacancy.salaryInfo.to > 0) && (
                    <div className="mt-4 flex items-baseline gap-3 flex-wrap">
                      <div className="flex items-baseline gap-2">
                        {vacancy.salaryInfo.from > 0 && vacancy.salaryInfo.to > 0 ? (
                          <>
                            {vacancy.salaryInfo.from === vacancy.salaryInfo.to ? (
                              <>
                                <span className="text-3xl font-bold text-gray-900">
                                  {vacancy.salaryInfo.from.toLocaleString('ru-RU')}
                                </span>
                                <span className="text-2xl font-semibold text-gray-700">
                                  {vacancy.salaryInfo.currency === 'RUB' ? '₽' : vacancy.salaryInfo.currency === 'USD' ? '$' : '€'}
                                </span>
                              </>
                            ) : (
                              <>
                                <span className="text-3xl font-bold text-gray-900">
                                  {vacancy.salaryInfo.from.toLocaleString('ru-RU')}–{vacancy.salaryInfo.to.toLocaleString('ru-RU')}
                                </span>
                                <span className="text-2xl font-semibold text-gray-700">
                                  {vacancy.salaryInfo.currency === 'RUB' ? '₽' : vacancy.salaryInfo.currency === 'USD' ? '$' : '€'}
                                </span>
                              </>
                            )}
                          </>
                        ) : vacancy.salaryInfo.from > 0 ? (
                          <>
                            <span className="text-lg text-gray-600">от</span>
                            <span className="text-3xl font-bold text-gray-900">
                              {vacancy.salaryInfo.from.toLocaleString('ru-RU')}
                            </span>
                            <span className="text-2xl font-semibold text-gray-700">
                              {vacancy.salaryInfo.currency === 'RUB' ? '₽' : vacancy.salaryInfo.currency === 'USD' ? '$' : '€'}
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="text-lg text-gray-600">до</span>
                            <span className="text-3xl font-bold text-gray-900">
                              {vacancy.salaryInfo.to.toLocaleString('ru-RU')}
                            </span>
                            <span className="text-2xl font-semibold text-gray-700">
                              {vacancy.salaryInfo.currency === 'RUB' ? '₽' : vacancy.salaryInfo.currency === 'USD' ? '$' : '€'}
                            </span>
                          </>
                        )}
                      </div>
                      {vacancy.salaryInfo.type && (
                        <span className="px-3 py-1 text-sm font-medium bg-color-1/10 text-color-1 rounded-full">
                          {vacancy.salaryInfo.type === 'gross' ? 'до вычета НДФЛ' : 'на руки'}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                {/* <IconButton
                  variant="ghost"
                  size="md"
                  onClick={() => handleToggleFavorite(vacancy.id)}
                  disabled={toggleFavoriteMutation.isPending}
                  aria-label={vacancy.isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'}
                  className="flex-shrink-0"
                >
                  {vacancy.isFavorite ? (
                    <svg
                      className="w-6 h-6 text-color-5"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        fillRule="evenodd"
                        d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                        clipRule="evenodd"
                      />
                    </svg>
                  ) : (
                    <svg
                      className="w-6 h-6 text-gray-400 hover:text-color-5 transition-colors"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                      />
                    </svg>
                  )}
                </IconButton> */}
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                {vacancy.experience && (
                  <div>
                    <span className="text-gray-500">Опыт работы:</span>
                    <span className="ml-2 font-medium text-gray-900">{vacancy.experience}</span>
                  </div>
                )}
                {vacancy.employmentType && (
                  <div>
                    <span className="text-gray-500">Тип занятости:</span>
                    <span className="ml-2 font-medium text-gray-900">
                      {vacancy.employmentType}
                    </span>
                  </div>
                )}
                {vacancy.contractType && (
                  <div>
                    <span className="text-gray-500">Оформление:</span>
                    <span className="ml-2 font-medium text-gray-900">{vacancy.contractType}</span>
                  </div>
                )}
                {vacancy.schedule && (
                  <div>
                    <span className="text-gray-500">График:</span>
                    <span className="ml-2 font-medium text-gray-900">{vacancy.schedule}</span>
                  </div>
                )}
                {vacancy.workingHours && (
                  <div>
                    <span className="text-gray-500">Рабочие часы:</span>
                    <span className="ml-2 font-medium text-gray-900">{vacancy.workingHours}</span>
                  </div>
                )}
                {vacancy.workFormat && (
                  <div>
                    <span className="text-gray-500">Формат работы:</span>
                    <span className="ml-2 font-medium text-gray-900">{vacancy.workFormat}</span>
                  </div>
                )}
                {vacancy.publicationDate && (
                  <div className="col-span-2">
                    <span className="text-gray-500">Дата публикации:</span>
                    <span className="ml-2 font-medium text-gray-900">
                      {formatDate(vacancy.publicationDate)}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200">
                <Button
                  onClick={handleTakeTest}
                  className="bg-color-1 hover:bg-color-1/90 text-white"
                >
                  Пройти тест
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Block 2: Text description */}
        {vacancy.descriptionHtml && (
          <Card>
            <CardContent className="p-6">
              <div
                className="text-gray-700 space-y-4 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-gray-900 [&_h2]:mt-6 [&_h2]:mb-3 [&_h2]:first:mt-0 [&_ul]:list-disc [&_ul]:ml-6 [&_ul]:space-y-2 [&_ol]:list-decimal [&_ol]:ml-6 [&_ol]:space-y-2 [&_p]:mb-4 [&_p]:leading-relaxed"
                dangerouslySetInnerHTML={{ __html: vacancy.descriptionHtml }}
              />
            </CardContent>
          </Card>
        )}

        {/* Block 3: Key skills */}
        {vacancy.keySkills && vacancy.keySkills.length > 0 && (
          <Card>
            <CardContent className="p-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Ключевые навыки</h2>
              <div className="flex flex-wrap gap-2">
                {vacancy.keySkills.map((skill, index) => (
                  <span
                    key={index}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-full text-sm font-medium transition-colors"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Right Column - Organization & Recommendations */}
      <div className="space-y-6">
        {/* Organization Card */}
        {vacancy.organization && (
          <OrganizationCard organization={vacancy.organization} />
        )}

        {/* Recommendations Block */}
        <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Рекомендации</h2>
          <p className="text-sm text-gray-600">
          Нам осталось совсем чуть-чуть! <br></br>
          Скоро здесь будут вакансии, которые подойдут вам по навыкам и опыту $)
          </p>
        </div>
        </div>
      </div>
    </div>
  );
};
