import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  type CreateVacancyPayload,
  useCreateVacancy,
  useVacancyManagers,
  useManagerVacancyForm,
  useUpdateManagerVacancy,
} from '@entities/vacancy';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/ui/Card';
import { Button } from '@shared/ui/Button';
import { cn } from '@shared/lib/utils';
import { useCreateTest } from '@entities/test';
import { useManagerProfileSettings } from '@features/settings';
import { SectionErrors, SectionKey, useCreateVacancyStore } from '@entities/vacancy/model/store/useCreateVacancyStore';
import { RenderSectionContent } from './ui/RenderSectionContent';


export const CreateVacancyPage = () => {
  const SECTION_CONFIG = useCreateVacancyStore((state) => state.SECTION_CONFIG)
  
  const navigate = useNavigate();
  const params = useParams<{ id?: string }>();
  const vacancyId = params.id;
  const isEditMode = Boolean(vacancyId);

  const [expandedSection, setExpandedSection] = useState<SectionKey>('mainInfo');
  const [completedSections, setCompletedSections] = useState<Record<SectionKey, boolean>>({
    mainInfo: false,
    contacts: false,
    additional: false,
    selection: false,
  });
  const errors = useCreateVacancyStore((state) => state.errors)
  const updateErrors = useCreateVacancyStore((state) => state.updateErrors)
  const formData = useCreateVacancyStore((state) => state.formData)
  const setFormData = useCreateVacancyStore((state) => state.setFormData)

  const managersQuery = useVacancyManagers();
  const createVacancyMutation = useCreateVacancy();
  const vacancyFormQuery = useManagerVacancyForm(vacancyId);
  const updateVacancyMutation = useUpdateManagerVacancy();
  const createTestMutation = useCreateTest();
  const { data: profileSettings } = useManagerProfileSettings();

  const loadFormDataToStore = (): CreateVacancyPayload => {
    if (formData.contacts.managerId) {
      return formData;
    }
    const [firstManager] = managersQuery.data;
    if (!firstManager) {
      return formData;
    }
    return {
      ...formData,
      contacts: {
        managerId: firstManager.id,
        managerName: firstManager.name,
        email: firstManager.email,
        phone: firstManager.phone,
      },
    };
  }

  const loadProfileSettingsFDtoStore = (): CreateVacancyPayload => {
    if (formData.contacts.email && formData.contacts.phone && formData.contacts.managerName) {
      return formData;
    }
    const fullName = `${profileSettings.firstName} ${profileSettings.lastName}`.trim();
    return {
      ...formData,
      contacts: {
        ...formData.contacts,
        managerName: formData.contacts.managerName || fullName,
        email: formData.contacts.email || profileSettings.email,
        phone: formData.contacts.phone || profileSettings.phone,
      },
    };
  }

  useEffect(() => {
    if (!managersQuery.data?.length) {
      return;
    }
    setFormData(loadFormDataToStore());
  }, [managersQuery.data]);

  useEffect(() => {
    if (!isEditMode || !vacancyFormQuery.data) {
      return;
    }
    setFormData(vacancyFormQuery.data);
    setCompletedSections({
      mainInfo: true,
      contacts: true,
      additional: true,
      selection: true,
    });
  }, [isEditMode, vacancyFormQuery.data]);

  useEffect(() => {
    if (isEditMode || !profileSettings) {
      return;
    }
    setFormData(loadProfileSettingsFDtoStore());
  }, [profileSettings, isEditMode]);

  
  const updateSectionErrors = (section: SectionKey, sectionErrors: SectionErrors) => {
    updateErrors(errors, section, sectionErrors)
  };

  const validateMainInfo = () => {
    const sectionErrors: SectionErrors = {};
    const { title, city, salary, address, hideAddress, description, skills } = formData.mainInfo;

    if (!title.trim()) {
      sectionErrors['mainInfo.title'] = 'Введите название вакансии';
    }

    if (!city) {
      sectionErrors['mainInfo.city'] = 'Укажите город';
    }

    if (salary.from && salary.to && salary.from > salary.to) {
      sectionErrors['mainInfo.salary'] = 'Проверьте диапазон дохода';
    }

    if (!hideAddress && !address?.trim()) {
      sectionErrors['mainInfo.address'] = 'Добавьте адрес или включите опцию скрытия';
    }

    if (!description || !description.replace(/<[^>]+>/g, '').trim()) {
      sectionErrors['mainInfo.description'] = 'Расскажите о вакансии';
    }

    if (!skills.length) {
      sectionErrors['mainInfo.skills'] = 'Добавьте ключевые навыки';
    }

    updateSectionErrors('mainInfo', sectionErrors);
    return Object.keys(sectionErrors).length === 0;
  };

  const validateContacts = () => {
    const sectionErrors: SectionErrors = {};
    const { managerName, email, phone } = formData.contacts;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!managerName || !managerName.trim()) {
      sectionErrors['contacts.managerId'] = 'Введите имя менеджера';
    }

    if (!email.trim() || !emailRegex.test(email)) {
      sectionErrors['contacts.email'] = 'Введите корректный email';
    }

    if (!phone.trim()) {
      sectionErrors['contacts.phone'] = 'Укажите телефон';
    }

    updateSectionErrors('contacts', sectionErrors);
    return Object.keys(sectionErrors).length === 0;
  };

  const validateAdditional = () => {
    const sectionErrors: SectionErrors = {};

    formData.additional.languages.forEach((language) => {
      if (!language.languageId) {
        sectionErrors[`additional.languages.${language.id}`] = 'Выберите язык';
      }
    });

    updateSectionErrors('additional', sectionErrors);
    return Object.keys(sectionErrors).length === 0;
  };

  const validateSelection = () => {
    const sectionErrors: SectionErrors = {};

    if (!formData.selection.questions.length) {
      sectionErrors['selection.questions'] = 'Добавьте минимум один вопрос';
    }

    formData.selection.questions.forEach((question) => {
      if (!question.title.trim()) {
        sectionErrors[`selection.question.${question.id}.title`] = 'Заполните вопрос';
      }

      if (question.score < 0) {
        sectionErrors[`selection.question.${question.id}.score`] = 'Баллы не могут быть отрицательными';
      }

      if (question.type === 'text' && !question.maxLength) {
        sectionErrors[`selection.question.${question.id}.maxLength`] = 'Укажите ограничение символов';
      }

      if (
        question.type === 'single_choice' &&
        (!question.options || question.options.filter((option) => option.trim()).length < 2)
      ) {
        sectionErrors[`selection.question.${question.id}.options`] =
          'Добавьте минимум два варианта ответа';
      }

      if (
        (question.type === 'single_choice' || question.type === 'boolean') &&
        (!question.correctAnswers || !question.correctAnswers.length)
      ) {
        sectionErrors[`selection.question.${question.id}.correctAnswers`] =
          'Выберите правильные ответы';
      }
    });

    updateSectionErrors('selection', sectionErrors);
    return Object.keys(sectionErrors).length === 0;
  };

  const handleContinue = (sectionKey: SectionKey) => {
    const validators: Record<SectionKey, () => boolean> = {
      mainInfo: validateMainInfo,
      contacts: validateContacts,
      additional: validateAdditional,
      selection: validateSelection,
    };

    const isValid = validators[sectionKey]();
    if (!isValid) {
      return;
    }

    setCompletedSections((prev) => ({ ...prev, [sectionKey]: true }));
    const currentIndex = SECTION_CONFIG.findIndex((section) => section.key === sectionKey);
    const nextSection = SECTION_CONFIG[currentIndex + 1];
    if (nextSection) {
      setExpandedSection(nextSection.key);
    }
  };

  const headerTitle = isEditMode ? 'Редактирование вакансии' : 'Создание вакансии';
  const headerSubtitle = isEditMode
    ? 'Обновите данные, чтобы поддерживать вакансию актуальной.'
    : 'Заполните все разделы, чтобы опубликовать вакансию';
  const submitButtonLabel = isEditMode ? 'Сохранить изменения' : 'Создать вакансию';
  const isSubmitting = isEditMode
    ? updateVacancyMutation.isPending || createTestMutation.isPending
    : createVacancyMutation.isPending;


  const isSectionDisabled = (sectionKey: SectionKey) => {
    if (isEditMode || sectionKey === 'mainInfo') {
      return false;
    }
    const currentIndex = SECTION_CONFIG.findIndex((section) => section.key === sectionKey);
    const previousSection = SECTION_CONFIG[currentIndex - 1];
    if (!previousSection) {
      return false;
    }
    return !completedSections[previousSection.key];
  };

  const isFormReady = isEditMode || Object.values(completedSections).every(Boolean);

  const handleSubmit = async () => {
    const isMainValid = validateMainInfo();
    const isContactsValid = validateContacts();
    const isAdditionalValid = validateAdditional();
    const isSelectionValid = validateSelection();

    if (!isMainValid || !isContactsValid || !isAdditionalValid || !isSelectionValid) {
      return;
    }

    // Преобразуем маркеры обратно в реальные значения
    const questionsWithRealValues = formData.selection.questions.map((question) => {
      if (!question.correctAnswers || question.correctAnswers.length === 0) {
        return question;
      }
      
      const realAnswers = question.correctAnswers.map((answer) => {
        const match = answer.match(/^__idx(\d+)__(.*)$/);
        if (match && match[2] !== undefined) {
          // Извлекаем реальное значение из маркера
          return match[2];
        }
        return answer;
      }).filter((answer): answer is string => answer !== undefined);
      
      return { ...question, correctAnswers: realAnswers };
    });

    const payload: CreateVacancyPayload = {
      ...formData,
      mainInfo: {
        ...formData.mainInfo,
        address: formData.mainInfo.hideAddress ? undefined : formData.mainInfo.address?.trim(),
      },
      selection: {
        ...formData.selection,
        questions: questionsWithRealValues,
      },
    };

    try {
      if (isEditMode && vacancyId) {
        // Обновляем вакансию
        await updateVacancyMutation.mutateAsync({ vacancyId, payload });
        
        // Всегда сохраняем тест через POST /tests, если есть вопросы
        if (questionsWithRealValues.length > 0) {
          try {
            await createTestMutation.mutateAsync({
              vacancyId: Number(vacancyId),
              questions: questionsWithRealValues,
              title: `Тест для вакансии: ${formData.mainInfo.title}`,
            });
          } catch (testError: any) {
            const testErrorMessage = testError?.response?.data?.detail || testError?.message || 'Неизвестная ошибка';
            alert(`Вакансия обновлена, но не удалось сохранить тест: ${testErrorMessage}`);
            navigate('/manager/vacancies');
            return;
          }
        }
        
        alert('Изменения сохранены');
      } else {
        await createVacancyMutation.mutateAsync(payload);
        alert('Вакансия успешно создана');
      }
      navigate('/manager/vacancies');
    } catch (error: any) {
      const errorMessage = error?.response?.data?.detail || error?.message || 'Неизвестная ошибка';
      alert(
        isEditMode
          ? `Не удалось обновить вакансию: ${errorMessage}`
          : `Не удалось создать вакансию: ${errorMessage}`
      );
    }
  };


  if (isEditMode && vacancyFormQuery.isLoading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-gray-500">
        Загружаем вакансию...
      </div>
    );
  }

  if (isEditMode && vacancyFormQuery.isError) {
    const errorMessage =
      vacancyFormQuery.error instanceof Error
        ? vacancyFormQuery.error.message
        : 'Не удалось загрузить вакансию.';
    
    return (
      <div className="space-y-4 rounded-xl border border-red-200 bg-red-50 p-6">
        <p className="text-red-700 font-medium">Ошибка загрузки вакансии</p>
        <p className="text-red-600 text-sm">{errorMessage}</p>
        <div className="flex gap-2 justify-center">
          <Button variant="secondary" onClick={() => vacancyFormQuery.refetch()}>
            Попробовать снова
          </Button>
          <Button variant="outline" onClick={() => navigate('/manager/vacancies')}>
            Вернуться к списку
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">{headerTitle}</h1>
        <p className="text-sm text-gray-500">{headerSubtitle}</p>
      </div>

      <div className="space-y-4">
        {SECTION_CONFIG.map((section) => {
          const disabled = isSectionDisabled(section.key);
          const isExpanded = expandedSection === section.key;
          const isCompleted = completedSections[section.key];

          return (
            <Card key={section.key} className={cn(disabled && 'opacity-50')}>
              <CardHeader
                className="flex flex-row items-center justify-between gap-4"
                aria-disabled={disabled}
              >
                <div>
                  <CardTitle className="text-xl text-gray-900">{section.title}</CardTitle>
                  {section.subtitle && <p className="mt-1 text-sm text-gray-500">{section.subtitle}</p>}
                </div>
                <button
                  type="button"
                  aria-label={
                    disabled
                      ? 'Раздел недоступен'
                      : `${isExpanded ? 'Свернуть' : 'Развернуть'} раздел ${section.title}`
                  }
                  aria-expanded={isExpanded}
                  disabled={disabled}
                  onClick={() =>
                    setExpandedSection((prev) => (prev === section.key ? 'mainInfo' : section.key))
                  }
                  className="rounded-md border border-gray-200 px-3 py-1 text-sm text-gray-600 transition hover:border-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  {isCompleted ? 'Изменить' : isExpanded ? 'Свернуть' : 'Заполнить'}
                </button>
              </CardHeader>
              {isExpanded && (
                <CardContent className="space-y-6 border-t border-gray-100 pt-6">
                  {RenderSectionContent(section.key)}
                  <div className="flex justify-end">
                    <Button type="button" onClick={() => handleContinue(section.key)}>
                      {section.key === 'selection' ? 'Проверить раздел' : 'Продолжить'}
                    </Button>
                  </div>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>

      <div className="flex justify-end">
        <Button
          type="button"
          onClick={handleSubmit}
          disabled={(!isEditMode && !isFormReady) || isSubmitting}
          isLoading={isSubmitting}
        >
          {submitButtonLabel}
        </Button>
      </div>
    </div>
  );
};


