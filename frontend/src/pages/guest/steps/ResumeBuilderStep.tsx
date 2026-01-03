import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/ui/Card';
import { Input } from '@shared/ui/Input';
import { Textarea } from '@shared/ui/Textarea';
import { Select } from '@shared/ui/Select';
import { Button } from '@shared/ui/Button';
import { Checkbox } from '@shared/ui/Checkbox';
import { SkillsSelector } from '@widgets/skills-selector';
import { useGuestTestStore } from '@entities/guest-test';
import type { ResumeData } from '@entities/guest-test';
import { importFromHH, saveResume } from '@entities/guest-test/api/guestTestApi';
import type { WorkExperience, ResumeCompensationMode, ResumeLanguage, ResumeLanguageProficiency } from '@entities/resume';
import { useVacancyLanguages } from '@entities/vacancy';
import { cn } from '@shared/lib/utils';

// Predefined skills list
const AVAILABLE_SKILLS = [
  'React', 'TypeScript', 'JavaScript', 'Node.js', 'Python', 'Java',
  'PostgreSQL', 'MongoDB', 'Docker', 'AWS', 'Git', 'Agile', 'Scrum',
  'Product Management', 'UI/UX Design', 'Next.js', 'Vue.js', 'Angular',
  'Redux', 'Tailwind CSS', 'REST API', 'GraphQL', 'Microservices', 'CI/CD', 'Linux',
];

const EMPLOYMENT_TYPE_OPTIONS = [
  { value: 'full-time', label: 'Полная занятость' },
  { value: 'part-time', label: 'Частичная занятость' },
  { value: 'project', label: 'Проектная работа' },
  { value: 'internship', label: 'Стажировка' },
];

const CURRENCY_OPTIONS = [
  { value: 'RUB', label: 'RUB' },
  { value: 'USD', label: 'USD' },
  { value: 'EUR', label: 'EUR' },
];

const CITIZENSHIP_OPTIONS = [
  { value: 'Российская Федерация', label: 'Российская Федерация' },
  { value: 'Республика Беларусь', label: 'Республика Беларусь' },
  { value: 'Республика Казахстан', label: 'Республика Казахстан' },
];

const EDUCATION_LEVEL_OPTIONS = [
  { value: 'secondary', label: 'Среднее' },
  { value: 'vocational', label: 'Среднее специальное' },
  { value: 'bachelor', label: 'Бакалавр' },
  { value: 'master', label: 'Магистр' },
  { value: 'phd', label: 'Кандидат наук' },
];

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

interface ResumeBuilderStepProps {
  onComplete: () => void;
  onBack: () => void;
}

export const ResumeBuilderStep = ({ onComplete, onBack }: ResumeBuilderStepProps) => {
  const { vacancyId, steps, updateResumeData, completeStep, setStepError } = useGuestTestStore();
  const resumeStep = steps.resume;
  const contactData = steps.contact.data;
  const languagesQuery = useVacancyLanguages();

  const [formData, setFormData] = useState<ResumeData>({
    positionTitle: '',
    salary: {
      mode: 'gross' as ResumeCompensationMode,
      from: undefined,
      to: undefined,
      currency: 'RUB' as 'RUB' | 'USD' | 'EUR',
    },
    employmentType: '',
    phone: contactData?.phone || '',
    email: contactData?.email || '',
    about: '',
    citizenship: '',
    education: {
      level: '',
      institution: '',
      faculty: '',
      specialization: '',
      graduationYear: '',
    },
    skills: [],
    languages: [createLanguageEntry()],
    experiences: [],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isImporting, setIsImporting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Load saved data on mount
  useEffect(() => {
    if (resumeStep.data) {
      setFormData((prev) => ({ ...prev, ...resumeStep.data }));
    }
  }, [resumeStep.data]);

  const handleInputChange = (field: keyof ResumeData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Auto-save to store
    updateResumeData({ ...formData, [field]: value });
    
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleEducationChange = (field: string, value: string) => {
    const newEducation = { ...formData.education, [field]: value };
    setFormData((prev) => ({ ...prev, education: newEducation }));
    updateResumeData({ ...formData, education: newEducation });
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
    const newExperiences = [...(formData.experiences || []), newExperience];
    setFormData((prev) => ({ ...prev, experiences: newExperiences }));
    updateResumeData({ ...formData, experiences: newExperiences });
  };

  const handleRemoveExperience = (experienceId: string) => {
    const newExperiences = (formData.experiences || []).filter((exp) => exp.id !== experienceId);
    setFormData((prev) => ({ ...prev, experiences: newExperiences }));
    updateResumeData({ ...formData, experiences: newExperiences });
  };

  const handleExperienceChange = (
    experienceId: string,
    field: keyof WorkExperience,
    value: string | boolean
  ) => {
    const newExperiences = (formData.experiences || []).map((exp) =>
      exp.id === experienceId ? { ...exp, [field]: value } : exp
    );
    setFormData((prev) => ({ ...prev, experiences: newExperiences }));
    updateResumeData({ ...formData, experiences: newExperiences });
  };

  const handleLanguageChange = (
    languageId: string,
    patch: Partial<Omit<ResumeLanguage, 'id'>>
  ) => {
    const newLanguages = (formData.languages || []).map((language) =>
      language.id === languageId ? { ...language, ...patch } : language
    );
    setFormData((prev) => ({ ...prev, languages: newLanguages }));
    updateResumeData({ ...formData, languages: newLanguages });
  };

  const handleAddLanguage = () => {
    const newLanguages = [...(formData.languages || []), createLanguageEntry()];
    setFormData((prev) => ({ ...prev, languages: newLanguages }));
    updateResumeData({ ...formData, languages: newLanguages });
  };

  const handleRemoveLanguage = (languageId: string) => {
    if ((formData.languages || []).length === 1) return;
    const newLanguages = (formData.languages || []).filter((language) => language.id !== languageId);
    setFormData((prev) => ({ ...prev, languages: newLanguages }));
    updateResumeData({ ...formData, languages: newLanguages });
  };

  const handleImportFromHH = async () => {
    setIsImporting(true);
    setStepError('resume', undefined);

    try {
      const response = await importFromHH(vacancyId);

      if (response.success && response.resumeData) {
        setFormData((prev) => ({ ...prev, ...response.resumeData }));
        updateResumeData({ ...formData, ...response.resumeData });
      } else {
        setStepError('resume', response.error || 'Не удалось импортировать резюме');
      }
    } catch (error) {
      console.error('Failed to import from HH:', error);
      setStepError('resume', 'Ошибка при импорте. Заполните форму вручную.');
    } finally {
      setIsImporting(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.positionTitle?.trim()) {
      newErrors.positionTitle = 'Наименование позиции обязательно';
    }

    if (!formData.email?.trim()) {
      newErrors.email = 'Email обязателен';
    }

    if (!formData.phone?.trim()) {
      newErrors.phone = 'Телефон обязателен';
    }

    if (!formData.experiences || formData.experiences.length === 0) {
      newErrors.experiences = 'Добавьте хотя бы одно место работы';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSaving(true);
    setStepError('resume', undefined);

    try {
      const response = await saveResume(vacancyId, formData);

      if (response.success) {
        updateResumeData(formData);
        completeStep('resume');
        onComplete();
      } else {
        setStepError('resume', response.message || 'Ошибка сохранения резюме');
      }
    } catch (error) {
      console.error('Failed to save resume:', error);
      setStepError('resume', 'Ошибка при сохранении. Попробуйте еще раз.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Шаг 2: Резюме</h2>
          <p className="text-sm text-gray-600 mt-1">
            Импортируйте резюме из HH.ru или заполните вручную
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleImportFromHH}
          isLoading={isImporting}
          disabled={isImporting}
        >
          {isImporting ? 'Импорт...' : 'Импортировать из HH'}
        </Button>
      </div>

      {resumeStep.error && (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">{resumeStep.error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Position and Preferences */}
        <Card>
          <CardHeader>
            <CardTitle>Позиция и предпочтения</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Наименование позиции"
              value={formData.positionTitle || ''}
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
                      handleInputChange('salary', {
                        ...(formData.salary || {}),
                        mode: mode as ResumeCompensationMode,
                      })
                    }
                    className={cn(
                      'rounded-full border px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                      formData.salary?.mode === mode
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 text-gray-600'
                    )}
                  >
                    {mode === 'gross' ? 'до вычета налогов' : 'на руки'}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <Input
                type="number"
                label="От"
                value={formData.salary?.from ?? ''}
                onChange={(e) =>
                  handleInputChange('salary', {
                    ...(formData.salary || {}),
                    from: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                min={0}
              />
              <Input
                type="number"
                label="До"
                value={formData.salary?.to ?? ''}
                onChange={(e) =>
                  handleInputChange('salary', {
                    ...(formData.salary || {}),
                    to: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                min={0}
              />
              <Select
                label="Валюта"
                value={formData.salary?.currency || 'RUB'}
                onChange={(e) =>
                  handleInputChange('salary', {
                    ...(formData.salary || {}),
                    currency: e.target.value as 'RUB' | 'USD' | 'EUR',
                  })
                }
                options={CURRENCY_OPTIONS}
              />
            </div>
            <Select
              label="Тип занятости"
              value={formData.employmentType || ''}
              onChange={(e) => handleInputChange('employmentType', e.target.value)}
              options={EMPLOYMENT_TYPE_OPTIONS}
            />
          </CardContent>
        </Card>

        {/* Contacts */}
        <Card>
          <CardHeader>
            <CardTitle>Контакты</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Мобильный телефон"
              type="tel"
              value={formData.phone || ''}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              error={errors.phone}
              required
            />
            <Input
              label="Электронная почта"
              type="email"
              value={formData.email || ''}
              onChange={(e) => handleInputChange('email', e.target.value)}
              error={errors.email}
              required
            />
          </CardContent>
        </Card>

        {/* About */}
        <Card>
          <CardHeader>
            <CardTitle>О себе</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={formData.about || ''}
              onChange={(e) => handleInputChange('about', e.target.value)}
              placeholder="Расскажите о себе..."
              rows={6}
            />
            <Select
              label="Гражданство"
              value={formData.citizenship || ''}
              onChange={(e) => handleInputChange('citizenship', e.target.value)}
              options={CITIZENSHIP_OPTIONS}
            />
          </CardContent>
        </Card>

        {/* Education */}
        <Card>
          <CardHeader>
            <CardTitle>Образование</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select
              label="Уровень образования"
              value={formData.education?.level || ''}
              onChange={(e) => handleEducationChange('level', e.target.value)}
              options={EDUCATION_LEVEL_OPTIONS}
            />
            <Input
              label="Название учебного заведения"
              value={formData.education?.institution || ''}
              onChange={(e) => handleEducationChange('institution', e.target.value)}
            />
            <Input
              label="Факультет"
              value={formData.education?.faculty || ''}
              onChange={(e) => handleEducationChange('faculty', e.target.value)}
            />
            <Input
              label="Специализация"
              value={formData.education?.specialization || ''}
              onChange={(e) => handleEducationChange('specialization', e.target.value)}
            />
            <Select
              label="Год окончания"
              value={formData.education?.graduationYear?.toString() || ''}
              onChange={(e) => handleEducationChange('graduationYear', e.target.value)}
              options={YEAR_OPTIONS}
            />
          </CardContent>
        </Card>

        {/* Skills and Languages */}
        <Card>
          <CardHeader>
            <CardTitle>Навыки</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <SkillsSelector
              selectedSkills={formData.skills || []}
              availableSkills={AVAILABLE_SKILLS}
              onChange={(skills) => handleInputChange('skills', skills)}
            />
            <div className="space-y-4 mt-6">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-700">Знания языков</p>
                <Button type="button" variant="outline" size="sm" onClick={handleAddLanguage}>
                  Добавить язык
                </Button>
              </div>
              <div className="space-y-4">
                {(formData.languages || []).map((language) => (
                  <div
                    key={language.id}
                    className="space-y-4 rounded-lg border border-gray-200 p-4"
                  >
                    <div className="grid gap-4 md:grid-cols-2">
                      <Select
                        label="Язык"
                        value={language.languageId}
                        onChange={(e) =>
                          handleLanguageChange(language.id, { languageId: e.target.value })
                        }
                        options={(languagesQuery.data || []).map((option) => ({
                          value: option.id,
                          label: option.label,
                        }))}
                      />
                      <Select
                        label="Уровень владения"
                        value={language.proficiency}
                        onChange={(e) =>
                          handleLanguageChange(language.id, {
                            proficiency: e.target.value as ResumeLanguageProficiency,
                          })
                        }
                        options={PROFICIENCY_OPTIONS}
                      />
                    </div>
                    {(formData.languages || []).length > 1 && (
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

        {/* Work Experience */}
        <Card>
          <CardHeader>
            <CardTitle>Опыт работы</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {errors.experiences && (
              <p className="text-sm text-red-600">{errors.experiences}</p>
            )}
            {(!formData.experiences || formData.experiences.length === 0) ? (
              <p className="text-sm text-gray-500">Добавьте место работы</p>
            ) : (
              (formData.experiences || []).map((exp, index) => (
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
                        required
                      />
                      <Input
                        label="Должность"
                        value={exp.position}
                        onChange={(e) =>
                          handleExperienceChange(exp.id, 'position', e.target.value)
                        }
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
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddExperience}
            >
              Добавить место работы
            </Button>
          </CardContent>
        </Card>

        {/* Submit Buttons */}
        <div className="flex gap-3 pt-4 border-t border-gray-200">
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
            disabled={isSaving}
          >
            Назад
          </Button>
          <Button
            type="submit"
            className="flex-1"
            isLoading={isSaving}
            disabled={isSaving}
          >
            {isSaving ? 'Сохранение...' : 'Продолжить'}
          </Button>
        </div>
      </form>
    </div>
  );
};

