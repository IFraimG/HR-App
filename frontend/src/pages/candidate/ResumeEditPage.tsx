import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/ui/Card';
import { Input } from '@shared/ui/Input';
import { Textarea } from '@shared/ui/Textarea';
import { Select } from '@shared/ui/Select';
import { Button } from '@shared/ui/Button';
import { Checkbox } from '@shared/ui/Checkbox';
import { SkillsSelector } from '@widgets/skills-selector';
import { useMyResume, useUpdateMyResume } from '@entities/resume';
import type { WorkExperience, ResumeCompensationMode, ResumeLanguage, ResumeLanguageProficiency } from '@entities/resume';
import { useVacancyLanguages } from '@entities/vacancy';
import { cn } from '@shared/lib/utils';

// Predefined skills list
const AVAILABLE_SKILLS = [
  'React',
  'TypeScript',
  'JavaScript',
  'Node.js',
  'Python',
  'Java',
  'PostgreSQL',
  'MongoDB',
  'Docker',
  'AWS',
  'Git',
  'Agile',
  'Scrum',
  'Product Management',
  'UI/UX Design',
  'Next.js',
  'Vue.js',
  'Angular',
  'Redux',
  'Tailwind CSS',
  'REST API',
  'GraphQL',
  'Microservices',
  'CI/CD',
  'Linux',
];

// Employment type options
const EMPLOYMENT_TYPE_OPTIONS = [
  { value: 'full-time', label: 'Полная занятость' },
  { value: 'part-time', label: 'Частичная занятость' },
  { value: 'project', label: 'Проектная работа' },
  { value: 'internship', label: 'Стажировка' },
];

// Currency options
const CURRENCY_OPTIONS = [
  { value: 'RUB', label: 'RUB' },
  { value: 'USD', label: 'USD' },
  { value: 'EUR', label: 'EUR' },
];

// Citizenship options
const CITIZENSHIP_OPTIONS = [
  { value: 'Российская Федерация', label: 'Российская Федерация' },
  { value: 'Республика Беларусь', label: 'Республика Беларусь' },
  { value: 'Республика Казахстан', label: 'Республика Казахстан' },
  { value: 'Республика Армения', label: 'Республика Армения' },
  { value: 'Республика Азербайджан', label: 'Республика Азербайджан' },
  { value: 'Грузия', label: 'Грузия' },
];

// Education level options
const EDUCATION_LEVEL_OPTIONS = [
  { value: 'secondary', label: 'Среднее' },
  { value: 'vocational', label: 'Среднее специальное' },
  { value: 'bachelor', label: 'Бакалавр' },
  { value: 'master', label: 'Магистр' },
  { value: 'phd', label: 'Кандидат наук' },
];

// Generate year options (last 30 years)
const generateYearOptions = () => {
  const currentYear = new Date().getFullYear();
  const years = [];
  for (let i = 0; i < 30; i++) {
    const year = currentYear - i;
    years.push({ value: year.toString(), label: year.toString() });
  }
  return years;
};

const YEAR_OPTIONS = generateYearOptions();

// Language proficiency options
const PROFICIENCY_OPTIONS: { value: ResumeLanguageProficiency; label: string }[] = [
  { value: 'basic', label: 'Начальный' },
  { value: 'intermediate', label: 'Средний' },
  { value: 'advanced', label: 'Продвинутый' },
];

const generateLocalId = () => Math.random().toString(36).slice(2, 9);

const createLanguageEntry = (): ResumeLanguage => ({
  id: generateLocalId(),
  languageId: '',
  proficiency: 'basic',
});

export const ResumeEditPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: resume, isLoading, error } = useMyResume(id);
  const updateMutation = useUpdateMyResume(id);
  const languagesQuery = useVacancyLanguages();

  const [formData, setFormData] = useState({
    positionTitle: '',
    salary: {
      mode: 'gross' as ResumeCompensationMode,
      from: undefined as number | undefined,
      to: undefined as number | undefined,
      currency: 'RUB' as 'RUB' | 'USD' | 'EUR',
    },
    employmentType: '',
    phone: '',
    email: '',
    about: '',
    citizenship: '',
    education: {
      level: '',
      institution: '',
      faculty: '',
      specialization: '',
      graduationYear: '' as string | number,
    },
    skills: [] as string[],
    languages: [] as ResumeLanguage[],
    experiences: [] as WorkExperience[],
  });

  const availableLanguages = useMemo(() => languagesQuery.data ?? [], [languagesQuery.data]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState('');

  // Initialize form with resume data
  useEffect(() => {
    if (resume) {
      setFormData({
        positionTitle: resume.positionTitle || '',
        salary: {
          mode: resume.salary?.mode ?? ('gross' as ResumeCompensationMode),
          from: resume.salary?.from,
          to: resume.salary?.to,
          currency: resume.salary?.currency ?? ('RUB' as 'RUB' | 'USD' | 'EUR'),
        },
        employmentType: resume.employmentType || '',
        phone: resume.phone || '',
        email: resume.email || '',
        about: resume.about || '',
        citizenship: resume.citizenship || '',
        education: {
          level: resume.education?.level || '',
          institution: resume.education?.institution || '',
          faculty: resume.education?.faculty || '',
          specialization: resume.education?.specialization || '',
          graduationYear: resume.education?.graduationYear || '',
        },
        skills: resume.skills || [],
        languages: resume.languages && resume.languages.length > 0 ? resume.languages : [createLanguageEntry()],
        experiences: resume.experiences || [],
      });
    }
  }, [resume]);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleEducationChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      education: { ...prev.education, [field]: value },
    }));
  };

  const handleAddExperience = () => {
    const newExperience: WorkExperience = {
      id: `exp-${Date.now()}`,
      companyName: '',
      position: '',
      city: '',
      startDate: '',
      endDate: '',
      isCurrentJob: false,
      description: '',
    };
    setFormData((prev) => ({
      ...prev,
      experiences: [...prev.experiences, newExperience],
    }));
  };

  const handleRemoveExperience = (experienceId: string) => {
    setFormData((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((exp) => exp.id !== experienceId),
    }));
  };

  const handleExperienceChange = (
    experienceId: string,
    field: keyof WorkExperience,
    value: string | boolean
  ) => {
    setFormData((prev) => ({
      ...prev,
      experiences: prev.experiences.map((exp) =>
        exp.id === experienceId ? { ...exp, [field]: value } : exp
      ),
    }));
  };

  const handleLanguageChange = (
    languageId: string,
    patch: Partial<Omit<ResumeLanguage, 'id'>>
  ) => {
    setFormData((prev) => ({
      ...prev,
      languages: prev.languages.map((language) =>
        language.id === languageId ? { ...language, ...patch } : language
      ),
    }));
  };

  const handleAddLanguage = () => {
    setFormData((prev) => ({
      ...prev,
      languages: [...prev.languages, createLanguageEntry()],
    }));
  };

  const handleRemoveLanguage = (languageId: string) => {
    setFormData((prev) => ({
      ...prev,
      languages:
        prev.languages.length === 1
          ? prev.languages
          : prev.languages.filter((language) => language.id !== languageId),
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.positionTitle.trim()) {
      newErrors.positionTitle = 'Наименование позиции обязательно';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email обязателен';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Введите корректный email';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Телефон обязателен';
    }

    if (formData.experiences.length === 0) {
      newErrors.experiences = 'Добавьте хотя бы одно место работы';
    } else {
      formData.experiences.forEach((exp, index) => {
        if (!exp.companyName.trim()) {
          newErrors[`experience-${index}-companyName`] = 'Название организации обязательно';
        }
        if (!exp.position.trim()) {
          newErrors[`experience-${index}-position`] = 'Должность обязательна';
        }
        if (!exp.startDate) {
          newErrors[`experience-${index}-startDate`] = 'Дата начала обязательна';
        }
      });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage('');
    setErrors({});

    if (!validateForm()) {
      return;
    }

    try {
      // Используем PUT /resumes/me для сохранения резюме
      // Убеждаемся, что все поля отправляются, даже если они пустые
      const dataToSend: Partial<typeof formData> = {
        positionTitle: formData.positionTitle,
        salary: formData.salary,
        employmentType: formData.employmentType,
        phone: formData.phone,
        email: formData.email,
        about: formData.about,
        citizenship: formData.citizenship,
        education: {
          level: formData.education.level,
          institution: formData.education.institution,
          faculty: formData.education.faculty,
          specialization: formData.education.specialization,
          graduationYear: formData.education.graduationYear,
        },
        skills: formData.skills,
        languages: formData.languages,
        experiences: formData.experiences,
      };
      
      await updateMutation.mutateAsync(dataToSend);

      setSuccessMessage('Резюме успешно сохранено');
      setTimeout(() => {
        navigate('/candidate/resumes');
      }, 1500);
    } catch (error) {
      setErrors({ submit: 'Ошибка при сохранении. Попробуйте еще раз.' });
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
        <div className="space-y-4">
          <div className="h-8 bg-gray-200 animate-pulse rounded-lg" />
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-64 bg-gray-200 animate-pulse rounded-lg" />
          ))}
        </div>
        <div className="h-96 bg-gray-200 animate-pulse rounded-lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-600 mb-4">Ошибка при загрузке резюме</p>
        <Button variant="outline" onClick={() => navigate('/candidate/resumes')}>
          Вернуться к списку резюме
        </Button>
      </div>
    );
  }

  if (!resume) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
      {/* Main Column - Form */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Редактировать резюме</h1>
          <div className="flex gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                // TODO: Implement import from hh.ru
              }}
            >
              Импортировать резюме из hh.ru
            </Button>
          </div>
        </div>

        {successMessage && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-600">{successMessage}</p>
          </div>
        )}

        {errors.submit && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600">{errors.submit}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 1. Summary Card */}
          <Card>
            <CardHeader>
              <CardTitle>Позиция и предпочтения</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                label="Наименование позиции"
                value={formData.positionTitle}
                onChange={(e) => handleInputChange('positionTitle', e.target.value)}
                error={errors.positionTitle}
                required
              />
              <div>
                <p className="mb-2 text-sm font-medium text-gray-700">Уровень дохода</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {['gross', 'net'].map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      aria-label={`Переключить режим ${mode === 'gross' ? 'до вычета' : 'на руки'}`}
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          salary: {
                            ...prev.salary,
                            mode: mode as ResumeCompensationMode,
                          },
                        }))
                      }
                      className={cn(
                        'rounded-full border px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                        formData.salary.mode === mode
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-200 text-gray-600'
                      )}
                    >
                      {mode === 'gross' ? 'до вычета налогов' : 'на руки'}
                    </button>
                  ))}
                </div>
                {errors.salary && (
                  <p className="mt-1 text-sm text-red-600">{errors.salary}</p>
                )}
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <Input
                  type="number"
                  label="От"
                  value={formData.salary.from ?? ''}
                  onChange={(event) =>
                    setFormData((prev) => ({
                      ...prev,
                      salary: {
                        ...prev.salary,
                        from: event.target.value ? Number(event.target.value) : undefined,
                      },
                    }))
                  }
                  min={0}
                />
                <Input
                  type="number"
                  label="До"
                  value={formData.salary.to ?? ''}
                  onChange={(event) =>
                    setFormData((prev) => ({
                      ...prev,
                      salary: {
                        ...prev.salary,
                        to: event.target.value ? Number(event.target.value) : undefined,
                      },
                    }))
                  }
                  min={0}
                />
                <Select
                  label="Валюта"
                  value={formData.salary.currency}
                  onChange={(event) =>
                    setFormData((prev) => ({
                      ...prev,
                      salary: {
                        ...prev.salary,
                        currency: event.target.value as 'RUB' | 'USD' | 'EUR',
                      },
                    }))
                  }
                  options={CURRENCY_OPTIONS}
                />
              </div>
              <Select
                label="Тип занятости"
                value={formData.employmentType}
                onChange={(e) => handleInputChange('employmentType', e.target.value)}
                options={EMPLOYMENT_TYPE_OPTIONS}
              />
            </CardContent>
          </Card>

          {/* 2. Contacts Card */}
          <Card>
            <CardHeader>
              <CardTitle>Контакты</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                label="Мобильный телефон"
                type="tel"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                error={errors.phone}
                required
              />
              <Input
                label="Электронная почта"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                error={errors.email}
                required
              />
            </CardContent>
          </Card>

          {/* 3. About Block */}
          <Card>
            <CardHeader>
              <CardTitle>О себе</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={formData.about}
                onChange={(e) => handleInputChange('about', e.target.value)}
                placeholder="Расскажите о себе, своих достижениях и опыте..."
                rows={6}
              />
              <Select
                label="Гражданство"
                value={formData.citizenship}
                onChange={(e) => handleInputChange('citizenship', e.target.value)}
                options={CITIZENSHIP_OPTIONS}
              />
            </CardContent>
          </Card>

          {/* 4. Education Block */}
          <Card>
            <CardHeader>
              <CardTitle>Образование</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select
                label="Уровень образования"
                value={formData.education.level}
                onChange={(e) => handleEducationChange('level', e.target.value)}
                options={EDUCATION_LEVEL_OPTIONS}
              />
              <Input
                label="Название учебного заведения"
                value={formData.education.institution}
                onChange={(e) => handleEducationChange('institution', e.target.value)}
              />
              <Input
                label="Факультет"
                value={formData.education.faculty}
                onChange={(e) => handleEducationChange('faculty', e.target.value)}
              />
              <Input
                label="Специализация"
                value={formData.education.specialization}
                onChange={(e) => handleEducationChange('specialization', e.target.value)}
              />
              <Select
                label="Год окончания"
                value={formData.education.graduationYear.toString()}
                onChange={(e) => handleEducationChange('graduationYear', e.target.value)}
                options={YEAR_OPTIONS}
              />
            </CardContent>
          </Card>

          {/* 5. Skills Block */}
          <Card>
            <CardHeader>
              <CardTitle>Навыки</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <SkillsSelector
                selectedSkills={formData.skills}
                availableSkills={AVAILABLE_SKILLS}
                onChange={(skills) => setFormData((prev) => ({ ...prev, skills }))}
                error={errors.skills}
              />
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-700">Знания языков</p>
                  <Button type="button" variant="outline" size="sm" onClick={handleAddLanguage}>
                    Добавить язык
                  </Button>
                </div>
                <div className="space-y-4">
                  {formData.languages.map((language) => (
                    <div
                      key={language.id}
                      className="space-y-4 rounded-lg border border-gray-200 p-4"
                    >
                      <div className="grid gap-4 md:grid-cols-2">
                        <Select
                          label="Язык"
                          value={language.languageId}
                          onChange={(event) =>
                            handleLanguageChange(language.id, { languageId: event.target.value })
                          }
                          options={availableLanguages.map((option) => ({
                            value: option.id,
                            label: option.label,
                          }))}
                          error={errors[`languages.${language.id}`]}
                        />
                        <Select
                          label="Уровень владения"
                          value={language.proficiency}
                          onChange={(event) =>
                            handleLanguageChange(language.id, {
                              proficiency: event.target.value as ResumeLanguageProficiency,
                            })
                          }
                          options={PROFICIENCY_OPTIONS}
                        />
                      </div>
                      {formData.languages.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          className="text-sm text-red-600 hover:text-red-700"
                          onClick={() => handleRemoveLanguage(language.id)}
                        >
                          Удалить язык
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 6. Work Experience Blocks */}
          <Card>
            <CardHeader>
              <CardTitle>Опыт работы</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {errors.experiences && (
                <p className="text-sm text-red-600">{errors.experiences}</p>
              )}
              {formData.experiences.length === 0 ? (
                <p className="text-sm text-gray-500">Добавьте место работы</p>
              ) : (
                formData.experiences.map((exp, index) => (
                  <Card key={exp.id} className="bg-gray-50">
                    <CardContent className="p-4 space-y-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-900">Место работы {index + 1}</h4>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveExperience(exp.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          Удалить
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input
                          label="Название организации"
                          value={exp.companyName}
                          onChange={(e) =>
                            handleExperienceChange(exp.id, 'companyName', e.target.value)
                          }
                          error={errors[`experience-${index}-companyName`]}
                          required
                        />
                        <Input
                          label="Должность"
                          value={exp.position}
                          onChange={(e) =>
                            handleExperienceChange(exp.id, 'position', e.target.value)
                          }
                          error={errors[`experience-${index}-position`]}
                          required
                        />
                        <Input
                          label="Город"
                          value={exp.city}
                          onChange={(e) => handleExperienceChange(exp.id, 'city', e.target.value)}
                        />
                        <Input
                          label="Дата начала (YYYY-MM)"
                          type="month"
                          value={exp.startDate}
                          onChange={(e) =>
                            handleExperienceChange(exp.id, 'startDate', e.target.value)
                          }
                          error={errors[`experience-${index}-startDate`]}
                          required
                        />
                        <Input
                          label="Дата окончания (YYYY-MM)"
                          type="month"
                          value={exp.endDate}
                          onChange={(e) =>
                            handleExperienceChange(exp.id, 'endDate', e.target.value)
                          }
                          disabled={exp.isCurrentJob}
                          error={errors[`experience-${index}-endDate`]}
                        />
                      </div>
                      <div className="flex items-center">
                        <Checkbox
                          label="Еще работаю"
                          checked={exp.isCurrentJob}
                          onChange={(e) => {
                            handleExperienceChange(exp.id, 'isCurrentJob', e.target.checked);
                            if (e.target.checked) {
                              handleExperienceChange(exp.id, 'endDate', '');
                            }
                          }}
                        />
                      </div>
                      <Textarea
                        label="Описание обязанностей и достижений"
                        value={exp.description}
                        onChange={(e) =>
                          handleExperienceChange(exp.id, 'description', e.target.value)
                        }
                        rows={4}
                      />
                    </CardContent>
                  </Card>
                ))
              )}
              <div className="pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddExperience}
                >
                  Добавить место работы
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex gap-3">
            <Button type="submit" size="lg" isLoading={updateMutation.isPending}>
              Сохранить
            </Button>
          </div>
        </form>
      </div>

      {/* Right Column - Placeholder */}
      <div className="hidden lg:block">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-gray-500">Дополнительная информация</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

