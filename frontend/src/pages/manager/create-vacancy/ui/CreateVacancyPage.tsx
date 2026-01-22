import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  type CreateVacancyPayload,
  useCreateVacancy,
  useVacancyManagers,
  useManagerVacancyForm,
  useUpdateManagerVacancy,
  useCreateVacancyStore,
  SectionKey,
} from '@entities/vacancy';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/ui/Card';
import { Button } from '@shared/ui/Button';
import { cn } from '@shared/lib';
import { useCreateTest } from '@entities/test';
import { useManagerProfileSettings } from '@features/settings';
import { RenderSectionContent } from '@features/create-vacancy';
import { CreateVacancyError } from '@widgets/errors';
import { useToast } from '@shared/ui/Toast';

export const CreateVacancyPage = () => {
  const SECTION_CONFIG = useCreateVacancyStore((state) => state.SECTION_CONFIG)
  
  const navigate = useNavigate();
  const toast = useToast()
  const params = useParams<{ id?: string }>();
  const vacancyId = params.id;
  const isEditMode = Boolean(vacancyId);

  const [expandedSection, setExpandedSection] = useState<SectionKey>('mainInfo');
  const [completedSections, setCompletedSections] = useState<Record<SectionKey, boolean>>({
    mainInfo: false,
    contacts: true,
    additional: true,
    selection: false,
  });
  const errors = useCreateVacancyStore((state) => state.errors)
  const formData = useCreateVacancyStore((state) => state.formData)
  const setFormData = useCreateVacancyStore((state) => state.setFormData)
  const validateMainInfoInStore = useCreateVacancyStore((state) => state.validateMainInfo)
  const validateContactsInStore = useCreateVacancyStore((state) => state.validateContacts)
  const validateAdditionalInStore = useCreateVacancyStore((state) => state.validateAdditional)
  const validateSelectionInStore = useCreateVacancyStore((state) => state.validateSelection)
  const clearFormDataInStore = useCreateVacancyStore((state) => state.clearFormData)
  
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
    const [firstManager]: any = managersQuery.data;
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

  // CreateVacancyPayload
  const loadProfileSettingsFDtoStore = (): any => {
    if (formData.contacts.email && formData.contacts.phone && formData.contacts.managerName) {
      return formData;
    }
    const fullName = `${profileSettings?.firstName} ${profileSettings?.lastName}`.trim();
    return {
      ...formData,
      contacts: {
        ...formData.contacts,
        managerName: formData.contacts.managerName || fullName,
        email: formData.contacts.email || profileSettings?.email,
        phone: formData.contacts.phone || profileSettings?.phone,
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

  
  const validateMainInfo = () => validateMainInfoInStore(formData, errors)
  const validateContacts = () => validateContactsInStore(formData, errors)
  const validateAdditional = () => validateAdditionalInStore(formData, errors)
  const validateSelection = () => validateSelectionInStore(formData, errors)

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
            toast.showToast(`Вакансия обновлена, но не удалось сохранить тест: ${testErrorMessage}`, "info", 5000)
            navigate('/manager/vacancies');
            return;
          }
        }

        toast.showToast('Изменения сохранены', "success", 5000)
      } else {
        const { id } = await createVacancyMutation.mutateAsync(payload);
        
        if (questionsWithRealValues.length > 0) {
            await createTestMutation.mutateAsync({
                vacancyId: Number(id),
                questions: questionsWithRealValues,
                title: `Тест для вакансии: ${formData.mainInfo.title}`,
            })
          }
        toast.showToast("Вакансия успешно создана", "success", 5000)
      }
      
      clearFormDataInStore()
      navigate('/manager/vacancies');
    } catch (error: any) {
      const errorMessage = error?.response?.data?.detail || error?.message || 'Неизвестная ошибка';
      toast.showToast(isEditMode
        ? `Не удалось обновить вакансию: ${errorMessage}`
        : `Не удалось создать вакансию: ${errorMessage}`, "error", 5000)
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
      <CreateVacancyError errorMessage={errorMessage } refetch={ () => vacancyFormQuery.refetch() } />
    )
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


