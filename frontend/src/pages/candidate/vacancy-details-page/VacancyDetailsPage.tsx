import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@shared/ui/Card';
import { Button } from '@shared/ui/Button';
import { OrganizationCard } from '@widgets/organization-card';
import { useVacancy } from '@entities/vacancy';
import { KeySkillsComponent } from './ui/KeySkillsComponent'
import { HeaderVacancyDetails } from './ui/HeaderVacancyDetails';
// import { useRecommendedVacancies } from '@entities/vacancy';


export const VacancyDetailsPage = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>()

  const { data: vacancy, isLoading, error } = useVacancy(id || '');
  // const {
    // data: recommendedVacancies,
    // isLoading: isLoadingRecommended,
  // } = useRecommendedVacancies();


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
        <HeaderVacancyDetails vacancy={ vacancy } id={id} />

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
          <KeySkillsComponent vacancy={vacancy} />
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
