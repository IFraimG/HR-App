import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/ui/Card';
import { Button } from '@shared/ui/Button';
import { useResume } from '@entities/resume';
import { useVacancyLanguages } from '@entities/vacancy';
import { 
  formatDate, 
  formatSalary, 
  formatEmploymentType, 
  formatEducationLevel, 
  formatLanguageProficiency 
} from '@shared/lib';

export const ManagerCandidateResumePage = () => {
  const { resumeId } = useParams<{ candidateId: string; resumeId: string }>();
  const navigate = useNavigate();
  const { data: resume, isLoading, error } = useResume(resumeId || '');
  const { data: languages } = useVacancyLanguages();

  const getLanguageName = (languageId: string) => {
    const language = languages?.find((lang) => lang.id === languageId);
    return language?.label || languageId;
  };

  const handleBack = () => {
    navigate(-1);
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="text-center py-8 text-gray-500">Загрузка резюме...</div>
      </div>
    );
  }

  if (error || !resume) {
    return (
      <div className="p-6">
        <div className="text-center py-8 text-red-600">
          {error ? 'Ошибка загрузки резюме' : 'Резюме не найдено'}
        </div>
        <div className="text-center">
          <Button variant="outline" onClick={handleBack}>
            Назад
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={handleBack}>
          Назад
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">Резюме кандидата</h1>
      </div>

      {/* Personal Information */}
      <Card>
        <CardHeader>
          <CardTitle>Личная информация</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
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
        </CardContent>
      </Card>

      {/* About */}
      {resume.about && (
        <Card>
          <CardHeader>
            <CardTitle>О себе</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 whitespace-pre-wrap">{resume.about}</p>
          </CardContent>
        </Card>
      )}

      {/* Salary and Employment */}
      <Card>
        <CardHeader>
          <CardTitle>Условия работы</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Желаемая зарплата</label>
            <p className="text-gray-900">{formatSalary(resume.salary)}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Тип занятости</label>
            <p className="text-gray-900">{formatEmploymentType(resume.employmentType)}</p>
          </div>
        </CardContent>
      </Card>

      {/* Skills */}
      {resume.skills && resume.skills.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Навыки</CardTitle>
          </CardHeader>
          <CardContent>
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
          </CardContent>
        </Card>
      )}

      {/* Education */}
      {resume.education && (
        <Card>
          <CardHeader>
            <CardTitle>Образование</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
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
          </CardContent>
        </Card>
      )}

      {/* Languages */}
      {resume.languages && resume.languages.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Языки</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {resume.languages.map((lang) => (
                <div key={lang.id} className="flex items-center justify-between">
                  <span className="text-gray-900">{getLanguageName(lang.languageId)}</span>
                  <span className="text-gray-600">{formatLanguageProficiency(lang.proficiency)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Work Experience */}
      {resume.experiences && resume.experiences.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Опыт работы</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {resume.experiences.map((exp) => (
              <div key={exp.id} className="border-l-2 border-blue-500 pl-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{exp.position}</h3>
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
                  <p className="text-gray-700 mt-2 whitespace-pre-wrap">{exp.description}</p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

