import { 
  BOOLEAN_CHOICES, 
  VacancyQuestionType,
  VacancyTestQuestion, 
  useCreateVacancyStore 
} from "@entities/vacancy";
import { symbolsConstraints } from "@shared/config/symbolsConstraints";
import { Button } from "@shared/ui/Button";
import { Checkbox } from "@shared/ui/Checkbox";
import { Input } from "@shared/ui/Input";
import { Select } from "@shared/ui/Select";
import { Textarea } from "@shared/ui/Textarea";
import { useState } from "react";


export const TestsSectionVacancy = () => {
  const QUESTION_TYPES = useCreateVacancyStore((state) => state.QUESTION_TYPES)
  const handleQuestionTypeChangeStore = useCreateVacancyStore((state) => state.handleQuestionTypeChange)
  const removeQuestionStore = useCreateVacancyStore((state) => state.removeQuestion)

  const handleOptionChangeStore = useCreateVacancyStore((state) => state.handleOptionChange)
  const handleQuestionAddStore = useCreateVacancyStore((state) => state.handleQuestionAdd)
  const handleQuestionFieldChangeStore = useCreateVacancyStore((state) => state.handleQuestionFieldChange)
  const handleAddOptionStore = useCreateVacancyStore((state) => state.handleAddOption)
  const handleRemoveOptionStore = useCreateVacancyStore((state) => state.handleRemoveOption)
  const handleToggleCorrectAnswerStore = useCreateVacancyStore((state) => state.handleToggleCorrectAnswer)
  
  const formData = useCreateVacancyStore((state) => state.formData)
  const setFormData = useCreateVacancyStore((state) => state.setFormData)

  const errors = useCreateVacancyStore((state) => state.errors)

  const [questionTypeToAdd, setQuestionTypeToAdd] = useState<VacancyQuestionType>('single_choice');

  const handleQuestionTypeChange = (questionId: string, type: VacancyQuestionType) => {
    setFormData(handleQuestionTypeChangeStore(formData, questionId, type));
  }

  const handleRemoveQuestion = (questionId: string) => {
    setFormData(removeQuestionStore(formData, questionId))
  }

  const handleOptionChange = (questionId: string, optionIndex: number, value: string) => {
    setFormData(handleOptionChangeStore(formData, questionId, optionIndex, value))
  }

  const handleAddQuestion = () => {
    if (formData.selection.questions.length >= 3) alert("Вы добавили максимальное количество тестов")
    else setFormData(handleQuestionAddStore(formData, questionTypeToAdd))
  }

  const handleQuestionFieldChange = (questionId: string, patch: Partial<VacancyTestQuestion>) => {
    setFormData(handleQuestionFieldChangeStore(formData, questionId, patch))
  }

  const handleAddOption = (questionId: string) => {
    setFormData(handleAddOptionStore(formData, questionId));
  }

  const handleRemoveOption = (questionId: string, optionIndex: number) => {
    setFormData(handleRemoveOptionStore(formData, questionId, optionIndex))
  }
   
  const handleToggleCorrectAnswer = (questionId: string, _answer: string, optionIndex?: number) => {
    setFormData(handleToggleCorrectAnswerStore(formData, questionId, _answer, optionIndex))
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
              <p className="text-lg font-medium text-gray-700">Тестовые вопросы</p>
              {errors['selection.questions'] && (
                <p className="text-sm text-red-600">{errors['selection.questions']}</p>
              )}
            </div>
            {/* <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Select
                value={questionTypeToAdd}
                onChange={(event) => setQuestionTypeToAdd(event.target.value as VacancyQuestionType)}
                options={QUESTION_TYPES}
              />
              <Button type="button" onClick={handleAddQuestion}>
                Добавить вопрос
              </Button>
            </div> */}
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
                
                <div className="mb-4">
                  <Textarea
                    label="Формулировка вопроса"
                    value={question.title}
                    maxLength={symbolsConstraints.vacancyQuestionTitle}
                    onChange={(event) =>
                      handleQuestionFieldChange(question.id, { title: event.target.value })
                    }
                    error={errors[`selection.question.${question.id}.title`]}
                  />
                  <p className="mt-2 text-xs text-gray-500 text-right">{question.title.length} / {symbolsConstraints.vacancyQuestionTitle} символов</p>
                </div>

                { question.type == 'text' ?
                  <div>
                    <Textarea
                      label="Ожидания от кандидата"
                      value={question.expectation}
                      maxLength={symbolsConstraints.vacancyExpectation}
                      onChange={(event) =>
                        handleQuestionFieldChange(question.id, { expectation: event.target.value })
                      }
                      error={errors[`selection.question.${question.id}.expectation`]}
                    />
                    <p className="mt-2 text-xs text-gray-500 text-right">{question?.expectation == null ? 0 : question?.expectation?.length} / {symbolsConstraints.vacancyExpectation} символов</p>
                  </div>
                : '' }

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
        <div className="flex gap-5 flex-row justify-center w-1/2">
          <p className="text-gray-600 text-nowrap">Укажите тип вопроса:</p>
          <Select
            className="max-w-64"
            value={questionTypeToAdd}
            onChange={(event) => setQuestionTypeToAdd(event.target.value as VacancyQuestionType)}
            options={QUESTION_TYPES}
          />
          <Button type="button" className="text-nowrap" onClick={handleAddQuestion}>
            Добавить вопрос
          </Button>
        </div>
      </div>
  )
}