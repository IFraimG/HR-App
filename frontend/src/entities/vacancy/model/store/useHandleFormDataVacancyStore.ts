import { StateCreator } from "zustand";
import { CreateVacancyStore } from "./useCreateVacancyStore";
import { CreateVacancyPayload, VacancyLanguageRequirement, VacancyQuestionType, VacancySkill, VacancyTestQuestion } from "@entities/vacancy/model/types";
import { createLanguageEntry } from "./useOptionsCreateVacancyStore";


type HandleFormDataVacancyAction = {
    handleQuestionTypeChange: (formData: CreateVacancyPayload, questionId: string, type: VacancyQuestionType) => CreateVacancyPayload
    removeQuestion: (formData: CreateVacancyPayload, questionId: string) => CreateVacancyPayload
    handleLang: (formData: CreateVacancyPayload, languageId: string, patch: Partial<Omit<VacancyLanguageRequirement, 'id'>>) => CreateVacancyPayload
    handleRemoveLang: (formData: CreateVacancyPayload, languageId: string) => CreateVacancyPayload
    handleOptionChange: (formData: CreateVacancyPayload, questionId: string, optionIndex: number, value: string) => CreateVacancyPayload
    handleAddLang: (formData: CreateVacancyPayload) => CreateVacancyPayload
    handleQuestionAdd: (formData: CreateVacancyPayload, questionTypeToAdd: VacancyQuestionType) => CreateVacancyPayload
    handleQuestionFieldChange: (formData: CreateVacancyPayload, questionId: string, patch: Partial<VacancyTestQuestion>) => CreateVacancyPayload
    handleSkillsChange: (formData: CreateVacancyPayload, nextSkills: VacancySkill[]) => CreateVacancyPayload
    handleAddOption: (formData: CreateVacancyPayload, questionId: string) => CreateVacancyPayload
    handleRemoveOption: (formData: CreateVacancyPayload, questionId: string, optionIndex: number) => CreateVacancyPayload
    handleToggleCorrectAnswer: (formData: CreateVacancyPayload, questionId: string, _answer: string, optionIndex?: number) => CreateVacancyPayload
}

export type HandleFormDataVacancy = HandleFormDataVacancyAction

export const useHandleFormDataVacancyStore: StateCreator<CreateVacancyStore, [], [], HandleFormDataVacancy> = ((set, get) => ({ 
    
    handleQuestionTypeChange: (formData: CreateVacancyPayload, questionId: string, type: VacancyQuestionType) => {
        return {
            ...formData,
            selection: {
              ...formData.selection,
              questions: formData.selection.questions.map((question) => {
                if (question.id !== questionId) {
                  return question;
                }
                const nextQuestion = get().createQuestion(type);
                return { ...nextQuestion, id: question.id };
              }),
            },
        }
    },

    removeQuestion: (formData: CreateVacancyPayload, questionId: string) => {
        return {
            ...formData,
            selection: {
                ...formData.selection,
                questions: formData.selection.questions.filter((question) => question.id !== questionId),
            },
        }
    },

    handleLang: (formData: CreateVacancyPayload, languageId: string, patch: Partial<Omit<VacancyLanguageRequirement, 'id'>>) => {
        return {
            ...formData,
            additional: {
              ...formData.additional,
              languages: formData.additional.languages.map((language) =>
                language.id === languageId ? { ...language, ...patch } : language
              ),
            },
        }
    },

    handleRemoveLang: (formData: CreateVacancyPayload, languageId: string) => {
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
    },

    handleOptionChange: (formData: CreateVacancyPayload, questionId: string, optionIndex: number, value: string) => {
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
                
                const correctAnswers = question.correctAnswers?.map((ans) => 
                  ans === oldValue ? value : ans
                ) ?? [];
                
                return { ...question, options, correctAnswers };
              }),
            },
        }
    },

    handleAddLang: (formData: CreateVacancyPayload) => {
        return {
            ...formData,
            additional: {
              ...formData.additional,
              languages: [...formData.additional.languages, createLanguageEntry()],
            },
        }
    },
  
    handleQuestionAdd: (formData: CreateVacancyPayload, questionTypeToAdd: VacancyQuestionType) => {
        return {
            ...formData,
            selection: {
              ...formData.selection,
              questions: [...formData.selection.questions, get().createQuestion(questionTypeToAdd)],
            },
        }
    },

    handleQuestionFieldChange: (formData: CreateVacancyPayload, questionId: string, patch: Partial<VacancyTestQuestion>) => {
        return {
            ...formData,
            selection: {
              ...formData.selection,
              questions: formData.selection.questions.map((question) =>
                question.id === questionId ? { ...question, ...patch } : question
              ),
            },
        }
    },

    handleSkillsChange: (formData: CreateVacancyPayload, nextSkills: VacancySkill[]) => {
        return {
            ...formData,
            mainInfo: {
              ...formData.mainInfo,
              skills: nextSkills,
            },
        }
    },

    handleAddOption: (formData: CreateVacancyPayload, questionId: string) => {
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
    },

    handleRemoveOption: (formData: CreateVacancyPayload, questionId: string, optionIndex: number) => {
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
    },

    handleToggleCorrectAnswer: (formData: CreateVacancyPayload, questionId: string, _answer: string, optionIndex?: number) => {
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
              })
            }
        }
    }
}))
