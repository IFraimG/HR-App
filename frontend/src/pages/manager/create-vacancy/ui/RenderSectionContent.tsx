import { useVacancyLanguages, useVacancySkills, VacancyCompensationMode, VacancyEmploymentType, VacancyExperienceLevel, VacancyLanguageProficiency, VacancyLanguageRequirement, VacancyQuestionType, VacancySkill, VacancyTestQuestion } from "@entities/vacancy";
import { BOOLEAN_CHOICES, createLanguageEntry, SectionKey, useCreateVacancyStore } from "@entities/vacancy/model/store/useCreateVacancyStore";
import { cn } from "@shared/lib";
import { Button } from "@shared/ui/Button";
import { Input } from "@shared/ui/Input";
import { Select } from "@shared/ui/Select";
import { SkillsSelector } from "@widgets/skills-selector";
import { useMemo, useState } from "react";
import { RichTextEditor } from "./RichTextEditor";
import { Textarea } from "@shared/ui/Textarea";
import { Checkbox } from "@shared/ui/Checkbox";

export const RenderSectionContent = (sectionKey: SectionKey,
) => {
    const EXPERIENCE_OPTIONS = useCreateVacancyStore((state) => state.EXPERIENCE_OPTIONS)
    const PROFICIENCY_OPTIONS = useCreateVacancyStore((state) => state.PROFICIENCY_OPTIONS)
    const EMPLOYMENT_OPTIONS = useCreateVacancyStore((state) => state.EMPLOYMENT_OPTIONS)
    const CITY_OPTIONS = useCreateVacancyStore((state) => state.CITY_OPTIONS)
    const CURRENCY_OPTIONS = useCreateVacancyStore((state) => state.CURRENCY_OPTIONS)
    const QUESTION_TYPES = useCreateVacancyStore((state) => state.QUESTION_TYPES)
    const createQuestion = useCreateVacancyStore((state) => state.createQuestion)
    const languagesQuery = useVacancyLanguages();

    const formData = useCreateVacancyStore((state) => state.formData)
    const setFormData = useCreateVacancyStore((state) => state.setFormData)

    const errors = useCreateVacancyStore((state) => state.errors)

    const skillsQuery = useVacancySkills();


    const [questionTypeToAdd, setQuestionTypeToAdd] = useState<VacancyQuestionType>('single_choice');
    const availableLanguages = useMemo(() => languagesQuery.data ?? [], [languagesQuery.data]);
    const availableSkills = useMemo(() => skillsQuery.data ?? [], [skillsQuery.data]);

    const handleQuestionFDtoStore = (questionId: string, type: VacancyQuestionType) => {
        return {
            ...formData,
            selection: {
              ...formData.selection,
              questions: formData.selection.questions.map((question) => {
                if (question.id !== questionId) {
                  return question;
                }
                const nextQuestion = createQuestion(type);
                return { ...nextQuestion, id: question.id };
              }),
            },
        }
    }
    const handleQuestionTypeChange = (questionId: string, type: VacancyQuestionType) => {
        setFormData(handleQuestionFDtoStore(questionId, type));
    };
    

    const removeQuestionFDtoStore = (questionId: string) => {
        return {
            ...formData,
            selection: {
                ...formData.selection,
                questions: formData.selection.questions.filter((question) => question.id !== questionId),
            },
        }
    }
    const handleRemoveQuestion = (questionId: string) => {
        removeQuestionFDtoStore(questionId)
    };

    const handleLangFDtoStore = (languageId: string, patch: Partial<Omit<VacancyLanguageRequirement, 'id'>>) => {
        return {
            ...formData,
            additional: {
              ...formData.additional,
              languages: formData.additional.languages.map((language) =>
                language.id === languageId ? { ...language, ...patch } : language
              ),
            },
        }
    }
    const handleLanguageChange = (languageId: string, patch: Partial<Omit<VacancyLanguageRequirement, 'id'>>) => {
        setFormData(handleLangFDtoStore(languageId, patch));
    };

    const handleAddLangFDtoStore = () => {
        return {
            ...formData,
            additional: {
              ...formData.additional,
              languages: [...formData.additional.languages, createLanguageEntry()],
            },
        }
    }
    const handleAddLanguage = () => {
        setFormData(handleAddLangFDtoStore());
    };

    const handleRemoveLangFDtoStore = (languageId: string) => {
        return {
            ...formData,
            additional: {
              ...formData.additional,
              languages:
              formData.additional.languages.length === 1
                  ? formData.additional.languages
                  : formData.additional.languages.filter((language) => language.id !== languageId),
            },
        }
    }
    const handleRemoveLanguage = (languageId: string) => {
        setFormData(handleRemoveLangFDtoStore(languageId));
    }


    const handleOptionChangeFDtoStore = (questionId: string, optionIndex: number, value: string) => {
        return {
            ...formData,
            selection: {
              ...formData.selection,
              questions: formData.selection.questions.map((question) => {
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
        }
    }
    const handleOptionChange = (questionId: string, optionIndex: number, value: string) => {
        setFormData(handleOptionChangeFDtoStore(questionId, optionIndex, value))
    };


    const handleQuestionAddFDtoStore = () => {
        return {
            ...formData,
            selection: {
              ...formData.selection,
              questions: [...formData.selection.questions, createQuestion(questionTypeToAdd)],
            },
        }
    }
    const handleAddQuestion = () => {
        setFormData(handleQuestionAddFDtoStore())
    }
    

    const handleQuestionFieldChangeFDtoStore = (questionId: string, patch: Partial<VacancyTestQuestion>) => {
        return {
            ...formData,
            selection: {
              ...formData.selection,
              questions: formData.selection.questions.map((question) =>
                question.id === questionId ? { ...question, ...patch } : question
              ),
            },
        }
    }
    const handleQuestionFieldChange = (questionId: string, patch: Partial<VacancyTestQuestion>) => {
        setFormData(handleQuestionFieldChangeFDtoStore(questionId, patch))
    }

    const handleSkillsChangeFdToStore = (nextSkills: VacancySkill[]) => {
        return {
            ...formData,
            mainInfo: {
              ...formData.mainInfo,
              skills: nextSkills,
            },
        }
    }
    const handleSkillsChange = (skillNames: string[]) => {
        const nextSkills: VacancySkill[] = skillNames
          .map((name) => availableSkills.find((skill) => skill.name === name))
          .filter(Boolean) as VacancySkill[];
    
        setFormData(handleSkillsChangeFdToStore(nextSkills));
    };


    const handleAddOptionFDtoStore = (questionId: string) => {
        return {
            ...formData,
            selection: {
              ...formData.selection,
              questions: formData.selection.questions.map((question) => {
                if (question.id !== questionId) {
                  return question;
                }
      
                const options = question.options ? [...question.options, ''] : [''];
                return { ...question, options };
              }),
            },
        }
    }
    const handleAddOption = (questionId: string) => {
        setFormData(handleAddOptionFDtoStore(questionId));
    }
    
    const handleRemoveOptionFDtoStore = (questionId: string, optionIndex: number) => {
        return {
            ...formData,
            selection: {
              ...formData.selection,
              questions: formData.selection.questions.map((question) => {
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
        }
    }
    const handleRemoveOption = (questionId: string, optionIndex: number) => {
        setFormData(handleRemoveOptionFDtoStore(questionId, optionIndex))
    }
    
    const handleToggleCorrectAnswerFDtoStore = (questionId: string, _answer: string, optionIndex?: number) => {
        return {
            ...formData,
            selection: {
              ...formData.selection,
              questions: formData.selection.questions.map((question) => {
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
          }
    }
    const handleToggleCorrectAnswer = (questionId: string, _answer: string, optionIndex?: number) => {
        setFormData(handleToggleCorrectAnswerFDtoStore(questionId, _answer, optionIndex))
    }

    if (sectionKey === 'mainInfo') {
      return (
        <div className="space-y-6">
          <Input
            label="Название вакансии"
            placeholder="Например, Senior Frontend Engineer"
            value={formData.mainInfo.title}
            onChange={(event) => {
                const result = {
                    ...formData,
                    mainInfo: { ...formData.mainInfo, title: event.target.value },
                  }
              setFormData(result)
            } }
            error={errors['mainInfo.title']}
          />

          <div className="grid gap-4 md:grid-cols-2">
            <Select
              label="Город"
              value={formData.mainInfo.city}
              onChange={(event) => {
                const result = {
                    ...formData,
                    mainInfo: { ...formData.mainInfo, city: event.target.value },
                  }
                setFormData(result) }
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
                    onClick={() => {
                        const result = {
                            ...formData,
                            mainInfo: {
                              ...formData.mainInfo,
                              salary: {
                                ...formData.mainInfo.salary,
                                mode: mode as VacancyCompensationMode,
                              },
                            },
                        }
                      setFormData(result) 
                    }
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
              onChange={(event) => {
                const result = {
                    ...formData,
                    mainInfo: {
                      ...formData.mainInfo,
                      salary: {
                        ...formData.mainInfo.salary,
                        from: event.target.value ? Number(event.target.value) : undefined,
                      },
                    },
                  }
                setFormData(result)
                }
              }
              min={0}
            />
            <Input
              type="number"
              label="До"
              value={formData.mainInfo.salary.to ?? ''}
              onChange={(event) => {
                const result = {
                    ...formData,
                    mainInfo: {
                      ...formData.mainInfo,
                      salary: {
                        ...formData.mainInfo.salary,
                        to: event.target.value ? Number(event.target.value) : undefined,
                      },
                    },
                  }
                setFormData(result)
            }
              }
              min={0}
            />
            <Select
              label="Валюта"
              value={formData.mainInfo.salary.currency}
              onChange={(event) => {
                const result = {
                    ...formData,
                    mainInfo: {
                      ...formData.mainInfo,
                      salary: { ...formData.mainInfo.salary, currency: event.target.value as 'RUB' | 'USD' | 'EUR' },
                    },
                  }
                setFormData(result)
              } }
              options={CURRENCY_OPTIONS}
            />
          </div>

          <div className="space-y-3">
            <Input
              label="Адрес"
              placeholder="Улица, дом, офис"
              value={formData.mainInfo.address ?? ''}
              disabled={formData.mainInfo.hideAddress}
              onChange={(event) => {
                const result = {
                    ...formData,
                    mainInfo: { ...formData.mainInfo, address: event.target.value },
                  }
                setFormData(result) 
            }
              }
              error={errors['mainInfo.address']}
            />
            <Checkbox
              label="не указывать адрес"
              checked={formData.mainInfo.hideAddress}
              onChange={(event) => {
                const result = {
                    ...formData,
                    mainInfo: {
                      ...formData.mainInfo,
                      hideAddress: event.target.checked,
                      address: event.target.checked ? '' : formData.mainInfo.address,
                    },
                  }
                setFormData(result)
            }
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
                    onChange={(event) => {
                        const result = {
                            ...formData,
                            mainInfo: { ...formData.mainInfo, experience: event.target.value as VacancyExperienceLevel },
                          }
                        setFormData(result)
                    }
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
            onChange={(next) => {
                const result = {
                    ...formData,
                    mainInfo: { ...formData.mainInfo, description: next },
                  }
              setFormData(result)
            }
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
            onChange={(event) => {
                const result = {
                    ...formData,
                    contacts: { ...formData.contacts, managerName: event.target.value },
                  }
              setFormData(result)
            }
            }
            error={errors['contacts.managerId']}
          />
          <Input
            label="Email"
            placeholder="name@company.ru"
            value={formData.contacts.email}
            onChange={(event) => {
                const result = {
                    ...formData,
                    contacts: { ...formData.contacts, email: event.target.value },
                  }
              setFormData(result)
            }
        }
            error={errors['contacts.email']}
          />
          <div>
            <Input
              label="Телефон"
              placeholder="+7 (999) 999-99-99"
              value={formData.contacts.phone}
              onChange={(event) => {
                const result = {
                    ...formData,
                    contacts: { ...formData.contacts, phone: event.target.value },
                  }
                setFormData(result)
              }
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
                    onChange={(event) => {
                        const result = {
                            ...formData,
                            additional: {
                              ...formData.additional,
                              employmentType: event.target.value as VacancyEmploymentType,
                            },
                          }
                      setFormData(result)
                    }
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