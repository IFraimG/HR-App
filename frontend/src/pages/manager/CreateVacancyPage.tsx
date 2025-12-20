import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  type CreateVacancyPayload,
  type VacancyCompensationMode,
  type VacancyCoverLetterRange,
  type VacancyEmploymentType,
  type VacancyExperienceLevel,
  type VacancyLanguageProficiency,
  type VacancyLanguageRequirement,
  type VacancyQuestionType,
  type VacancySkill,
  type VacancyTestQuestion,
  useCreateVacancy,
  useVacancyLanguages,
  useVacancyManagers,
  useVacancySkills,
  useManagerVacancyForm,
  useUpdateManagerVacancy,
} from '@entities/vacancy';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/ui/Card';
import { Button } from '@shared/ui/Button';
import { Input } from '@shared/ui/Input';
import { Select } from '@shared/ui/Select';
import { Checkbox } from '@shared/ui/Checkbox';
import { Textarea } from '@shared/ui/Textarea';
import { SkillsSelector } from '@widgets/skills-selector';
import { cn } from '@shared/lib/utils';
import { useCreateTest } from '@entities/test';
import { useManagerProfileSettings } from '@features/settings';

type SectionKey = 'mainInfo' | 'contacts' | 'additional' | 'selection';

const CITY_OPTIONS = ['Москва', 'Санкт-Петербург', 'Новосибирск', 'Екатеринбург', 'Казань'];

const EXPERIENCE_OPTIONS: { value: VacancyExperienceLevel; label: string }[] = [
  { value: 'no_experience', label: 'нет опыта' },
  { value: 'intern', label: 'стажер' },
  { value: 'one_three', label: 'от 1 года до 3 лет' },
  { value: 'three_six', label: 'от 3 до 6 лет' },
  { value: 'six_plus', label: 'более 6 лет' },
];

const EMPLOYMENT_OPTIONS: { value: VacancyEmploymentType; label: string }[] = [
  { value: 'full_time', label: 'Полная занятость' },
  { value: 'part_time', label: 'Частичная занятость' },
  { value: 'project', label: 'Проектная работа или разовое задание' },
  { value: 'volunteer', label: 'Волонтерство' },
  { value: 'internship', label: 'Стажировка' },
];

const PROFICIENCY_OPTIONS: { value: VacancyLanguageProficiency; label: string }[] = [
  { value: 'basic', label: 'Начальный' },
  { value: 'intermediate', label: 'Средний' },
  { value: 'advanced', label: 'Продвинутый' },
];

const CURRENCY_OPTIONS = [
  { value: 'RUB', label: 'RUB' },
  { value: 'USD', label: 'USD' },
  { value: 'EUR', label: 'EUR' },
];

const COVER_LETTER_OPTIONS: { label: string; range: VacancyCoverLetterRange }[] = [
  { label: '60–100', range: { minWords: 60, maxWords: 100 } },
  { label: '100–150', range: { minWords: 100, maxWords: 150 } },
  { label: '150–200', range: { minWords: 150, maxWords: 200 } },
];

const QUESTION_TYPES: { value: VacancyQuestionType; label: string }[] = [
  { value: 'single_choice', label: 'Один вариант' },
  { value: 'boolean', label: 'Да / Нет' },
  { value: 'text', label: 'Текст' },
  { value: 'number', label: 'Число' },
];

const BOOLEAN_CHOICES = ['Да', 'Нет'];

const generateLocalId = () => Math.random().toString(36).slice(2, 9);

const createLanguageEntry = (): VacancyLanguageRequirement => ({
  id: generateLocalId(),
  languageId: '',
  proficiency: 'basic',
});

const createQuestion = (type: VacancyQuestionType): VacancyTestQuestion => {
  if (type === 'text') {
    return {
      id: generateLocalId(),
      title: '',
      type,
      score: 0,
      maxLength: 300,
    };
  }

  if (type === 'number') {
    return {
      id: generateLocalId(),
      title: '',
      type,
      score: 0,
      correctAnswers: [],
    };
  }

  if (type === 'boolean') {
    return {
      id: generateLocalId(),
      title: '',
      type,
      score: 0,
      options: [...BOOLEAN_CHOICES],
      correctAnswers: ['Да'],
    };
  }

  return {
    id: generateLocalId(),
    title: '',
    type,
    score: 0,
    options: ['', ''],
    correctAnswers: [],
  };
};

const DEFAULT_FORM: CreateVacancyPayload = {
  mainInfo: {
    title: '',
    city: '',
    salary: {
      mode: 'gross',
      from: undefined,
      to: undefined,
      currency: 'RUB',
    },
    address: '',
    hideAddress: false,
    experience: 'no_experience',
    description: '',
    skills: [],
  },
  contacts: {
    managerId: '',
    managerName: '',
    email: '',
    phone: '',
  },
  additional: {
    employmentType: 'full_time',
    languages: [createLanguageEntry()],
  },
  selection: {
    coverLetterRange: COVER_LETTER_OPTIONS[0]?.range ?? { minWords: 60, maxWords: 100 },
    questions: [
      {
        id: 'q1',
        title: "Каков результат 2 + '2' в JavaScript?",
        type: 'single_choice',
        options: ['4', "'22'", 'error'],
        correctAnswers: ["'22'"],
        score: 1,
      },
      {
        id: 'q2',
        title: 'Опишите, как бы вы оптимизировали скорость загрузки страницы.',
        type: 'text',
        maxLength: 300,
        score: 0,
      },
    ],
  },
};

const SECTION_CONFIG: { key: SectionKey; title: string; subtitle?: string }[] = [
  { key: 'mainInfo', title: 'Основная информация' },
  {
    key: 'contacts',
    title: 'Контактные данные',
    subtitle:
      'Соискатель увидит данные менеджера только после того, как получит приглашение на следующий этап.',
  },
  { key: 'additional', title: 'Дополнительно' },
  { key: 'selection', title: 'Конструктор теста. Отбор участников' },
];

interface SectionErrors {
  [key: string]: string;
}

const RichTextEditor = ({
  label,
  value,
  onChange,
  error,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  error?: string;
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const editorRef = React.useRef<HTMLDivElement>(null);
  const isInitializedRef = React.useRef(false);
  const lastExternalValueRef = React.useRef<string>(value);

  // Initialize content only once
  React.useEffect(() => {
    if (editorRef.current && !isInitializedRef.current) {
      editorRef.current.innerHTML = value || '<p></p>';
      isInitializedRef.current = true;
      lastExternalValueRef.current = value || '<p></p>';
    }
  }, []);

  // Update content only when value changes externally and editor is not focused
  React.useLayoutEffect(() => {
    if (editorRef.current && isInitializedRef.current && !isFocused && value !== lastExternalValueRef.current) {
      const currentContent = editorRef.current.innerHTML.trim();
      const newContent = (value || '<p></p>').trim();
      if (currentContent !== newContent) {
        editorRef.current.innerHTML = value || '<p></p>';
        lastExternalValueRef.current = value || '<p></p>';
      }
    }
  }, [value, isFocused]);

  const handleCommand = (command: string) => {
    document.execCommand(command);
    if (editorRef.current) {
      const newValue = editorRef.current.innerHTML;
      lastExternalValueRef.current = newValue;
      onChange(newValue);
    }
  };

  const handleInput = (event: React.FormEvent<HTMLDivElement>) => {
    const newValue = event.currentTarget.innerHTML;
    lastExternalValueRef.current = newValue;
    onChange(newValue);
  };

  const handleBlur = () => {
    setIsFocused(false);
    if (editorRef.current) {
      const currentValue = editorRef.current.innerHTML;
      if (currentValue !== value) {
        onChange(currentValue);
      }
    }
  };

  return (
    <div className="w-full">
      <div className="mb-2 flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700">{label}</label>
        <div className="inline-flex gap-2 text-sm text-gray-500">
          <button
            type="button"
            aria-label="Сделать текст жирным"
            tabIndex={0}
            onClick={() => handleCommand('bold')}
            className="rounded border border-gray-200 px-2 py-1 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            B
          </button>
          <button
            type="button"
            aria-label="Сделать текст курсивом"
            tabIndex={0}
            onClick={() => handleCommand('italic')}
            className="rounded border border-gray-200 px-2 py-1 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            I
          </button>
          <button
            type="button"
            aria-label="Добавить маркированный список"
            tabIndex={0}
            onClick={() => handleCommand('insertUnorderedList')}
            className="rounded border border-gray-200 px-2 py-1 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            •
          </button>
          <button
            type="button"
            aria-label="Добавить нумерованный список"
            tabIndex={0}
            onClick={() => handleCommand('insertOrderedList')}
            className="rounded border border-gray-200 px-2 py-1 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            1.
          </button>
        </div>
      </div>
      <div
        ref={editorRef}
        role="textbox"
        tabIndex={0}
        aria-label={label}
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        onFocus={() => setIsFocused(true)}
        onBlur={handleBlur}
        className={cn(
          'min-h-[160px] w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
          error && 'border-red-500 focus-visible:ring-red-500'
        )}
      />
      {!isFocused && !value && (
        <p className="mt-2 text-sm text-gray-400">Добавьте описание, обязанности, особенности.</p>
      )}
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
};

export const CreateVacancyPage = () => {
  const navigate = useNavigate();
  const params = useParams<{ id?: string }>();
  const vacancyId = params.id;
  const isEditMode = Boolean(vacancyId);
  const [formData, setFormData] = useState<CreateVacancyPayload>(DEFAULT_FORM);
  const [expandedSection, setExpandedSection] = useState<SectionKey>('mainInfo');
  const [completedSections, setCompletedSections] = useState<Record<SectionKey, boolean>>({
    mainInfo: false,
    contacts: false,
    additional: false,
    selection: false,
  });
  const [errors, setErrors] = useState<SectionErrors>({});
  const [questionTypeToAdd, setQuestionTypeToAdd] = useState<VacancyQuestionType>('single_choice');

  const managersQuery = useVacancyManagers();
  const skillsQuery = useVacancySkills();
  const languagesQuery = useVacancyLanguages();
  const createVacancyMutation = useCreateVacancy();
  const vacancyFormQuery = useManagerVacancyForm(vacancyId);
  const updateVacancyMutation = useUpdateManagerVacancy();
  const createTestMutation = useCreateTest();
  const { data: profileSettings } = useManagerProfileSettings();

  useEffect(() => {
    if (!managersQuery.data?.length) {
      return;
    }
    setFormData((prev) => {
      if (prev.contacts.managerId) {
        return prev;
      }
      const [firstManager] = managersQuery.data;
      if (!firstManager) {
        return prev;
      }
      return {
        ...prev,
        contacts: {
          managerId: firstManager.id,
          managerName: firstManager.name,
          email: firstManager.email,
          phone: firstManager.phone,
        },
      };
    });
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
    setFormData((prev) => {
      if (prev.contacts.email && prev.contacts.phone && prev.contacts.managerName) {
        return prev;
      }
      const fullName = `${profileSettings.firstName} ${profileSettings.lastName}`.trim();
      return {
        ...prev,
        contacts: {
          ...prev.contacts,
          managerName: prev.contacts.managerName || fullName,
          email: prev.contacts.email || profileSettings.email,
          phone: prev.contacts.phone || profileSettings.phone,
        },
      };
    });
  }, [profileSettings, isEditMode]);

  const availableSkills = useMemo(() => skillsQuery.data ?? [], [skillsQuery.data]);
  const availableLanguages = useMemo(() => languagesQuery.data ?? [], [languagesQuery.data]);

  const updateSectionErrors = (section: SectionKey, sectionErrors: SectionErrors) => {
    setErrors((prev) => {
      const nextErrors: SectionErrors = {};
      Object.entries(prev).forEach(([key, value]) => {
        if (!key.startsWith(`${section}.`)) {
          nextErrors[key] = value;
        }
      });
      return { ...nextErrors, ...sectionErrors };
    });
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


  const handleSkillsChange = (skillNames: string[]) => {
    const nextSkills: VacancySkill[] = skillNames
      .map((name) => availableSkills.find((skill) => skill.name === name))
      .filter(Boolean) as VacancySkill[];

    setFormData((prev) => ({
      ...prev,
      mainInfo: {
        ...prev.mainInfo,
        skills: nextSkills,
      },
    }));
  };

  const handleLanguageChange = (
    languageId: string,
    patch: Partial<Omit<VacancyLanguageRequirement, 'id'>>
  ) => {
    setFormData((prev) => ({
      ...prev,
      additional: {
        ...prev.additional,
        languages: prev.additional.languages.map((language) =>
          language.id === languageId ? { ...language, ...patch } : language
        ),
      },
    }));
  };

  const handleAddLanguage = () => {
    setFormData((prev) => ({
      ...prev,
      additional: {
        ...prev.additional,
        languages: [...prev.additional.languages, createLanguageEntry()],
      },
    }));
  };

  const handleRemoveLanguage = (languageId: string) => {
    setFormData((prev) => ({
      ...prev,
      additional: {
        ...prev.additional,
        languages:
          prev.additional.languages.length === 1
            ? prev.additional.languages
            : prev.additional.languages.filter((language) => language.id !== languageId),
      },
    }));
  };

  const handleQuestionFieldChange = (
    questionId: string,
    patch: Partial<VacancyTestQuestion>
  ) => {
    setFormData((prev) => ({
      ...prev,
      selection: {
        ...prev.selection,
        questions: prev.selection.questions.map((question) =>
          question.id === questionId ? { ...question, ...patch } : question
        ),
      },
    }));
  };

  const handleAddQuestion = () => {
    setFormData((prev) => ({
      ...prev,
      selection: {
        ...prev.selection,
        questions: [...prev.selection.questions, createQuestion(questionTypeToAdd)],
      },
    }));
  };

  const handleRemoveQuestion = (questionId: string) => {
    setFormData((prev) => ({
      ...prev,
      selection: {
        ...prev.selection,
        questions: prev.selection.questions.filter((question) => question.id !== questionId),
      },
    }));
  };

  const handleQuestionTypeChange = (questionId: string, type: VacancyQuestionType) => {
    setFormData((prev) => ({
      ...prev,
      selection: {
        ...prev.selection,
        questions: prev.selection.questions.map((question) => {
          if (question.id !== questionId) {
            return question;
          }
          const nextQuestion = createQuestion(type);
          return { ...nextQuestion, id: question.id };
        }),
      },
    }));
  };

  const handleOptionChange = (questionId: string, optionIndex: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      selection: {
        ...prev.selection,
        questions: prev.selection.questions.map((question) => {
          if (question.id !== questionId) {
            return question;
          }
          const options = question.options ? [...question.options] : [];
          const oldValue = options[optionIndex];
          options[optionIndex] = value;
          
          // Обновляем correctAnswers: заменяем старое значение на новое, если оно было правильным ответом
          const correctAnswers = question.correctAnswers?.map((ans) => 
            ans === oldValue ? value : ans
          ) ?? [];
          
          return { ...question, options, correctAnswers };
        }),
      },
    }));
  };

  const handleAddOption = (questionId: string) => {
    setFormData((prev) => ({
      ...prev,
      selection: {
        ...prev.selection,
        questions: prev.selection.questions.map((question) => {
          if (question.id !== questionId) {
            return question;
          }

          const options = question.options ? [...question.options, ''] : [''];
          return { ...question, options };
        }),
      },
    }));
  };

  const handleRemoveOption = (questionId: string, optionIndex: number) => {
    setFormData((prev) => ({
      ...prev,
      selection: {
        ...prev.selection,
        questions: prev.selection.questions.map((question) => {
          if (question.id !== questionId || !question.options) {
            return question;
          }
          const removedValue = question.options[optionIndex];
          const options = question.options.filter((_, index) => index !== optionIndex);
          const correctAnswers = question.correctAnswers?.filter(
            (answer) => answer !== removedValue
          );
          return { ...question, options, correctAnswers };
        }),
      },
    }));
  };

  const handleToggleCorrectAnswer = (questionId: string, _answer: string, optionIndex?: number) => {
    setFormData((prev) => ({
      ...prev,
      selection: {
        ...prev.selection,
        questions: prev.selection.questions.map((question) => {
          if (question.id !== questionId) {
            return question;
          }

          // Для single_choice, boolean, number используем точное значение из options по индексу
          if (!question.options || optionIndex === undefined || optionIndex < 0 || optionIndex >= question.options.length) {
            return question;
          }

          const exactAnswer = question.options[optionIndex]!;
          const currentAnswers = question.correctAnswers ?? [];
          
          // Создаем уникальный маркер включающий индекс, чтобы различать одинаковые значения
          const answerMarker = `__idx${optionIndex}__${exactAnswer}`;
          const currentMarker = currentAnswers[0];
          
          // Извлекаем индекс из маркера или используем indexOf для обратной совместимости
          let currentSelectedIndex = -1;
          if (currentMarker) {
            const indexMatch = currentMarker.match(/^__idx(\d+)__/);
            if (indexMatch && indexMatch[1]) {
              currentSelectedIndex = parseInt(indexMatch[1], 10);
            } else {
              // Обратная совместимость: если нет маркера, используем indexOf
              currentSelectedIndex = question.options.indexOf(currentMarker);
            }
          }
          
          const isSelected = currentSelectedIndex === optionIndex;

          // Для single_choice всегда устанавливаем только один правильный ответ
          if (question.type === 'single_choice' || question.type === 'boolean' || question.type === 'number') {
            // Если этот ответ уже выбран, снимаем выбор; иначе устанавливаем его как единственный правильный
            return { 
              ...question, 
              correctAnswers: isSelected ? [] : [answerMarker] 
            };
          }

          return question;
        }),
      },
    }));
  };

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

  const renderSectionContent = (sectionKey: SectionKey) => {
    if (sectionKey === 'mainInfo') {
      return (
        <div className="space-y-6">
          <Input
            label="Название вакансии"
            placeholder="Например, Senior Frontend Engineer"
            value={formData.mainInfo.title}
            onChange={(event) =>
              setFormData((prev) => ({
                ...prev,
                mainInfo: { ...prev.mainInfo, title: event.target.value },
              }))
            }
            error={errors['mainInfo.title']}
          />

          <div className="grid gap-4 md:grid-cols-2">
            <Select
              label="Город"
              value={formData.mainInfo.city}
              onChange={(event) =>
                setFormData((prev) => ({
                  ...prev,
                  mainInfo: { ...prev.mainInfo, city: event.target.value },
                }))
              }
              options={CITY_OPTIONS.map((city) => ({ value: city, label: city }))}
              error={errors['mainInfo.city']}
            />

            <div>
              <p className="mb-2 text-sm font-medium text-gray-700">Предполагаемый уровень дохода</p>
              <div className="flex flex-wrap gap-2">
                {['gross', 'net'].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    aria-label={`Переключить режим ${mode === 'gross' ? 'до вычета' : 'на руки'}`}
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        mainInfo: {
                          ...prev.mainInfo,
                          salary: {
                            ...prev.mainInfo.salary,
                            mode: mode as VacancyCompensationMode,
                          },
                        },
                      }))
                    }
                    className={cn(
                      'rounded-full border px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                      formData.mainInfo.salary.mode === mode
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 text-gray-600'
                    )}
                  >
                    {mode === 'gross' ? 'до вычета налогов' : 'на руки'}
                  </button>
                ))}
              </div>
              {errors['mainInfo.salary'] && (
                <p className="mt-1 text-sm text-red-600">{errors['mainInfo.salary']}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Input
              type="number"
              label="От"
              value={formData.mainInfo.salary.from ?? ''}
              onChange={(event) =>
                setFormData((prev) => ({
                  ...prev,
                  mainInfo: {
                    ...prev.mainInfo,
                    salary: {
                      ...prev.mainInfo.salary,
                      from: event.target.value ? Number(event.target.value) : undefined,
                    },
                  },
                }))
              }
              min={0}
            />
            <Input
              type="number"
              label="До"
              value={formData.mainInfo.salary.to ?? ''}
              onChange={(event) =>
                setFormData((prev) => ({
                  ...prev,
                  mainInfo: {
                    ...prev.mainInfo,
                    salary: {
                      ...prev.mainInfo.salary,
                      to: event.target.value ? Number(event.target.value) : undefined,
                    },
                  },
                }))
              }
              min={0}
            />
            <Select
              label="Валюта"
              value={formData.mainInfo.salary.currency}
              onChange={(event) =>
                setFormData((prev) => ({
                  ...prev,
                  mainInfo: {
                    ...prev.mainInfo,
                    salary: { ...prev.mainInfo.salary, currency: event.target.value as 'RUB' | 'USD' | 'EUR' },
                  },
                }))
              }
              options={CURRENCY_OPTIONS}
            />
          </div>

          <div className="space-y-3">
            <Input
              label="Адрес"
              placeholder="Улица, дом, офис"
              value={formData.mainInfo.address ?? ''}
              disabled={formData.mainInfo.hideAddress}
              onChange={(event) =>
                setFormData((prev) => ({
                  ...prev,
                  mainInfo: { ...prev.mainInfo, address: event.target.value },
                }))
              }
              error={errors['mainInfo.address']}
            />
            <Checkbox
              label="не указывать адрес"
              checked={formData.mainInfo.hideAddress}
              onChange={(event) =>
                setFormData((prev) => ({
                  ...prev,
                  mainInfo: {
                    ...prev.mainInfo,
                    hideAddress: event.target.checked,
                    address: event.target.checked ? '' : prev.mainInfo.address,
                  },
                }))
              }
            />
          </div>

          <div>
            <p className="mb-3 text-sm font-medium text-gray-700">Опыт работы</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {EXPERIENCE_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  className={cn(
                    'flex cursor-pointer items-center rounded-md border px-4 py-3 text-sm text-gray-700 transition hover:border-blue-500',
                    formData.mainInfo.experience === option.value && 'border-blue-500 bg-blue-50 text-blue-700'
                  )}
                >
                  <input
                    type="radio"
                    name="experience"
                    value={option.value}
                    checked={formData.mainInfo.experience === option.value}
                    onChange={(event) =>
                      setFormData((prev) => ({
                        ...prev,
                        mainInfo: { ...prev.mainInfo, experience: event.target.value as VacancyExperienceLevel },
                      }))
                    }
                    className="mr-2"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </div>

          <RichTextEditor
            label="Расскажите про вакансию"
            value={formData.mainInfo.description}
            onChange={(next) =>
              setFormData((prev) => ({
                ...prev,
                mainInfo: { ...prev.mainInfo, description: next },
              }))
            }
            error={errors['mainInfo.description']}
          />

          <SkillsSelector
            selectedSkills={formData.mainInfo.skills.map((skill) => skill.name)}
            availableSkills={availableSkills.map((skill) => skill.name)}
            onChange={handleSkillsChange}
            error={errors['mainInfo.skills']}
          />
        </div>
      );
    }

    if (sectionKey === 'contacts') {
      return (
        <div className="space-y-6">
          <Input
            label="Менеджер вакансии"
            placeholder="Введите имя менеджера"
            value={formData.contacts.managerName}
            onChange={(event) =>
              setFormData((prev) => ({
                ...prev,
                contacts: { ...prev.contacts, managerName: event.target.value },
              }))
            }
            error={errors['contacts.managerId']}
          />
          <Input
            label="Email"
            placeholder="name@company.ru"
            value={formData.contacts.email}
            onChange={(event) =>
              setFormData((prev) => ({
                ...prev,
                contacts: { ...prev.contacts, email: event.target.value },
              }))
            }
            error={errors['contacts.email']}
          />
          <div>
            <Input
              label="Телефон"
              placeholder="+7 (999) 999-99-99"
              value={formData.contacts.phone}
              onChange={(event) =>
                setFormData((prev) => ({
                  ...prev,
                  contacts: { ...prev.contacts, phone: event.target.value },
                }))
              }
              error={errors['contacts.phone']}
            />
            <p className="mt-2 text-sm text-gray-500">
              Мы еще не добавили виртуальный call-трекинг. Соискатели увидят настоящий номер.
            </p>
          </div>
        </div>
      );
    }

    if (sectionKey === 'additional') {
      return (
        <div className="space-y-6">
          <div>
            <p className="mb-3 text-sm font-medium text-gray-700">Тип занятости</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {EMPLOYMENT_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  className={cn(
                    'flex cursor-pointer items-center rounded-md border px-4 py-3 text-sm text-gray-700 transition hover:border-blue-500',
                    formData.additional.employmentType === option.value &&
                      'border-blue-500 bg-blue-50 text-blue-700'
                  )}
                >
                  <input
                    type="radio"
                    name="employment-type"
                    value={option.value}
                    checked={formData.additional.employmentType === option.value}
                    onChange={(event) =>
                      setFormData((prev) => ({
                        ...prev,
                        additional: {
                          ...prev.additional,
                          employmentType: event.target.value as VacancyEmploymentType,
                        },
                      }))
                    }
                    className="mr-2"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-700">Знания языков</p>
              <Button type="button" variant="outline" size="sm" onClick={handleAddLanguage}>
                Добавить язык
              </Button>
            </div>
            <div className="space-y-4">
              {formData.additional.languages.map((language) => (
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
                      error={errors[`additional.languages.${language.id}`]}
                    />
                    <Select
                      label="Уровень владения"
                      value={language.proficiency}
                      onChange={(event) =>
                        handleLanguageChange(language.id, {
                          proficiency: event.target.value as VacancyLanguageProficiency,
                        })
                      }
                      options={PROFICIENCY_OPTIONS}
                    />
                  </div>
                  {formData.additional.languages.length > 1 && (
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
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700">Тестовые вопросы</p>
              {errors['selection.questions'] && (
                <p className="text-sm text-red-600">{errors['selection.questions']}</p>
              )}
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Select
                value={questionTypeToAdd}
                onChange={(event) => setQuestionTypeToAdd(event.target.value as VacancyQuestionType)}
                options={QUESTION_TYPES}
              />
              <Button type="button" onClick={handleAddQuestion}>
                Добавить вопрос
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            {formData.selection.questions.map((question, index) => (
              <div key={question.id} className="rounded-xl border border-gray-200 p-5">
                <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <span className="rounded-full bg-gray-100 px-3 py-1">Вопрос {index + 1}</span>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Select
                      value={question.type}
                      onChange={(event) =>
                        handleQuestionTypeChange(question.id, event.target.value as VacancyQuestionType)
                      }
                      options={QUESTION_TYPES}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      className="text-red-600 hover:text-red-700"
                      onClick={() => handleRemoveQuestion(question.id)}
                    >
                      Удалить
                    </Button>
                  </div>
                </div>

                <Textarea
                  label="Формулировка вопроса"
                  value={question.title}
                  onChange={(event) =>
                    handleQuestionFieldChange(question.id, { title: event.target.value })
                  }
                  error={errors[`selection.question.${question.id}.title`]}
                />

                <div className="mt-4 grid gap-4 md:grid-cols-3">
                  <Input
                    type="number"
                    label="Баллы"
                    min={0}
                    value={question.score}
                    onChange={(event) =>
                      handleQuestionFieldChange(question.id, {
                        score: Number(event.target.value),
                      })
                    }
                    error={errors[`selection.question.${question.id}.score`]}
                  />
                  {question.type === 'text' && (
                    <Input
                      type="number"
                      label="Максимум символов"
                      min={50}
                      value={question.maxLength ?? 300}
                      onChange={(event) =>
                        handleQuestionFieldChange(question.id, {
                          maxLength: Number(event.target.value),
                        })
                      }
                      error={errors[`selection.question.${question.id}.maxLength`]}
                    />
                  )}
                </div>

                {(question.type === 'single_choice' ||
                  question.type === 'boolean' ||
                  question.type === 'number') && (
                  <div className="mt-5 space-y-3">
                    <p className="text-sm font-medium text-gray-700">Варианты ответа</p>
                    {question.type === 'boolean' ? (
                      <div className="space-y-2">
                        {BOOLEAN_CHOICES.map((option, optionIndex) => (
                          <label key={option} className="flex items-center gap-3 text-sm text-gray-700">
                            <input
                              type="radio"
                              name={`boolean-${question.id}`}
                              checked={question.correctAnswers?.includes(option)}
                              onChange={() => handleToggleCorrectAnswer(question.id, option, optionIndex)}
                            />
                            {option}
                          </label>
                        ))}
                      </div>
                    ) : question.type === 'number' ? (
                      <Input
                        type="number"
                        label="Правильный ответ"
                        value={question.correctAnswers?.[0] ?? ''}
                        onChange={(event) =>
                          handleQuestionFieldChange(question.id, {
                            correctAnswers: [event.target.value],
                          })
                        }
                        error={errors[`selection.question.${question.id}.correctAnswers`]}
                      />
                    ) : (
                      <div className="space-y-3">
                        {(question.options ?? []).map((option, optionIndex) => (
                          <div key={`${question.id}-option-${optionIndex}`} className="flex flex-col gap-2 md:flex-row md:items-center">
                            <Input
                              className="flex-1"
                              value={option}
                              onChange={(event) =>
                                handleOptionChange(question.id, optionIndex, event.target.value)
                              }
                              placeholder={`Вариант ${optionIndex + 1}`}
                            />
                            <div className="flex items-center gap-2">
                              <Checkbox
                                checked={
                                  question.options && 
                                  question.correctAnswers?.length === 1 && 
                                  optionIndex < question.options.length
                                    ? (() => {
                                        const currentMarker = question.correctAnswers[0]!;
                                        const indexMatch = currentMarker.match(/^__idx(\d+)__/);
                                        if (indexMatch && indexMatch[1]) {
                                          return parseInt(indexMatch[1], 10) === optionIndex;
                                        }
                                        // Обратная совместимость
                                        return question.options.indexOf(currentMarker) === optionIndex;
                                      })()
                                    : false
                                }
                                onChange={() => handleToggleCorrectAnswer(question.id, option, optionIndex)}
                                label="Правильный"
                              />
                              {question.options && question.options.length > 2 && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  className="text-xs text-red-600"
                                  onClick={() => handleRemoveOption(question.id, optionIndex)}
                                >
                                  Удалить
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                        <Button type="button" variant="outline" size="sm" onClick={() => handleAddOption(question.id)}>
                          Добавить вариант
                        </Button>
                        {errors[`selection.question.${question.id}.options`] && (
                          <p className="text-sm text-red-600">
                            {errors[`selection.question.${question.id}.options`]}
                          </p>
                        )}
                        {errors[`selection.question.${question.id}.correctAnswers`] && (
                          <p className="text-sm text-red-600">
                            {errors[`selection.question.${question.id}.correctAnswers`]}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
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
                  {renderSectionContent(section.key)}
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


