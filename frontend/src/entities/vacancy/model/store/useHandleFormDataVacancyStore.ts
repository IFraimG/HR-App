import { StateCreator } from "zustand";
import { CreateVacancyStore } from "./useCreateVacancyStore";
import { 
  createLanguageEntry, VacancyLanguageRequirement, VacancyQuestionType, VacancySkill, VacancyTestQuestion 
} from "@entities/vacancy"
import { ManagerProfileSettings } from "@features/settings";


type HandleFormDataVacancyAction = {
    handleQuestionTypeChange: (questionId: string, type: VacancyQuestionType) => void
    removeQuestion: (questionId: string) => void
    handleLang: (languageId: string, patch: Partial<Omit<VacancyLanguageRequirement, 'id'>>) => void
    handleRemoveLang: (languageId: string) => void
    handleOptionChange: (questionId: string, optionIndex: number, value: string) => void
    handleAddLang: () => void
    handleQuestionAdd: (questionTypeToAdd: VacancyQuestionType) => void
    handleQuestionFieldChange: (questionId: string, patch: Partial<VacancyTestQuestion>) => void
    handleSkillsChange: (nextSkills: VacancySkill[]) => void
    handleAddOption: (questionId: string) => void
    handleRemoveOption: (questionId: string, optionIndex: number) => void
    handleToggleCorrectAnswer: (questionId: string, _answer: string, optionIndex?: number) => void
    loadContacts: (firstManager: any) => void
    loadProfileSettings: (profileSettings: ManagerProfileSettings | undefined) => void
}

export type HandleFormDataVacancy = HandleFormDataVacancyAction

export const useHandleFormDataVacancyStore: StateCreator<CreateVacancyStore, [], [], HandleFormDataVacancy> = ((set, get) => ({ 
    
    handleQuestionTypeChange: (questionId: string, type: VacancyQuestionType) => {
      const questionsResult: VacancyTestQuestion[] = get().formData.selection.questions.map((question) => {
        if (question.id !== questionId) {
          return question;
        }
        const nextQuestion: VacancyTestQuestion = get().createQuestion(type);
        return { ...nextQuestion, id: question.id };
      })

      set((state) => {
        state.formData.selection.questions = questionsResult
      })
    },

    removeQuestion: (questionId: string) => {
      const questionResult: VacancyTestQuestion[] = get().formData.selection.questions.filter((question) => question.id !== questionId)

      set((state) => {
          state.formData.selection.questions = questionResult
      })
    },

    handleLang: (languageId: string, patch: Partial<Omit<VacancyLanguageRequirement, 'id'>>) => {
      const languagesResult = get().formData.additional.languages.map((language) =>
        language.id === languageId ? { ...language, ...patch } : language
      )

      set((state) => {
        state.formData.additional.languages = languagesResult
      })
    },

    handleRemoveLang: (languageId: string) => {
      const languagesResult = get().formData.additional.languages.length === 1
      ? get().formData.additional.languages
      : get().formData.additional.languages.filter((language) => language.id !== languageId)

      set((state) => {
        state.formData.additional.languages = languagesResult
      })
    },

    handleOptionChange: (questionId: string, optionIndex: number, value: string) => {
      const questionsResult = get().formData.selection.questions.map((question) => {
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
      })
      
      set((state) => {
        state.formData.selection.questions = questionsResult
      })
    },

    handleAddLang: () => {
      set((state) => {
        state.formData.additional.languages.push(createLanguageEntry())
      })
    },
  
    handleQuestionAdd: (questionTypeToAdd: VacancyQuestionType) => {
      set((state) => {
        state.formData.selection.questions.push(state.createQuestion(questionTypeToAdd))
      })
    },

    handleQuestionFieldChange: (questionId: string, patch: Partial<VacancyTestQuestion>) => {
      const questionsResult = get().formData.selection.questions.map((question) =>
        question.id === questionId ? { ...question, ...patch } : question
      )

      set((state) => {
        state.formData.selection.questions = questionsResult
      })
    },

    handleSkillsChange: (nextSkills: VacancySkill[]) => {
      set((state) => {
        state.formData.mainInfo.skills = nextSkills
      })
    },

    handleAddOption: (questionId: string) => {
      const questionsResult = get().formData.selection.questions.map((question) => {
        if (question.id !== questionId) {
          return question;
        }

        const options = question.options ? [...question.options, ''] : [''];
        return { ...question, options };
      })

      set((state) => {
        state.formData.selection.questions = questionsResult
      })
    },

    handleRemoveOption: (questionId: string, optionIndex: number) => {
      const questionsResult = get().formData.selection.questions.map((question) => {
        if (question.id !== questionId || !question.options) {
          return question;
        }
        const removedValue = question.options[optionIndex];
        const options = question.options.filter((_, index) => index !== optionIndex);
        const correctAnswers = question.correctAnswers?.filter(
          (answer) => answer !== removedValue
        );
        return { ...question, options, correctAnswers };
      })

      set((state) => {
        state.formData.selection.questions = questionsResult
      })
    },

    handleToggleCorrectAnswer: (questionId: string, _answer: string, optionIndex?: number) => {
      const questionsResult = get().formData.selection.questions.map((question) => {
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

      set((state) => {
        state.formData.selection.questions = questionsResult
      })
    },

    loadContacts: (firstManager: any) => {
      set((state) => {
        state.formData.contacts = {
          managerId: firstManager.id,
          managerName: firstManager.name,
          email: firstManager.email,
          phone: firstManager.phone,
        }
      })
    },

    loadProfileSettings: (profileSettings: ManagerProfileSettings | undefined) => {
      const fullName = `${profileSettings?.firstName} ${profileSettings?.lastName}`.trim();
      set((state) => {
        state.formData.contacts.managerName = state.formData.contacts.managerName || fullName
        state.formData.contacts.email =  state.formData.contacts.email || profileSettings?.email || ""
        state.formData.contacts.phone =  state.formData.contacts.phone || profileSettings?.phone || ""
      })
    }
}))
