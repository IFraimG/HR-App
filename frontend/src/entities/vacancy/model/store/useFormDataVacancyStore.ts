import { COVER_LETTER_OPTIONS, createLanguageEntry, CreateVacancyPayload, SectionErrors, SectionKey } from "@entities/vacancy"
import { CreateVacancyStore } from "./useCreateVacancyStore"
import { StateCreator } from "zustand"
import { symbolsConstraints } from "@shared/config/symbolsConstraints"

type FormDataVacancyState = {
    errors: SectionErrors
    formData: CreateVacancyPayload
}

type FormDataVacancyAction = {
    updateErrors: (prev: SectionErrors, section: SectionKey, sectionErrors: SectionErrors) => any
    setFormData: (newFormData: CreateVacancyPayload) => any
    validateMainInfo: (formData: CreateVacancyPayload, prevErrors: SectionErrors) => boolean
    validateContacts: (formData: CreateVacancyPayload, prevErrors: SectionErrors) => boolean
    validateAdditional: (formData: CreateVacancyPayload, prevErrors: SectionErrors) => boolean
    validateSelection: (formData: CreateVacancyPayload, prevErrors: SectionErrors) => boolean
}

export type FormDataVacancy = FormDataVacancyState & FormDataVacancyAction

export const useFormDataVacancyStore: StateCreator<CreateVacancyStore, [], [], FormDataVacancy> = ((set, get) => ({ 
    errors: {},
    updateErrors: (prev: SectionErrors, section: SectionKey, sectionErrors: SectionErrors) => {
        const nextErrors: SectionErrors = {};
        Object.entries(prev).forEach(([key, value]) => {
            if (!key.startsWith(`${section}.`)) {
                nextErrors[key] = value;
            }
        })
        set((state) => ({
            ...state, errors: { ...nextErrors, ...sectionErrors }
        }))
    },
    formData: {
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
                expectation: '',
                maxLength: symbolsConstraints.vacancyQuestionTitle,
                score: 0,
            },
            ],
        },
    },
    setFormData: (newFormData: CreateVacancyPayload) => set((state) => ({
        ...state, formData: {...state.formData, ...newFormData} 
    })),

    validateMainInfo: (formData: CreateVacancyPayload, prevErrors: SectionErrors) => {
        const sectionErrors: SectionErrors = {};
        const { title, city, salary, address, hideAddress, description, skills } = formData.mainInfo;
    
        if (!title.trim()) {
          sectionErrors['mainInfo.title'] = 'Введите название вакансии';
        }
    
        // if (!city) {
        //   sectionErrors['mainInfo.city'] = 'Укажите город';
        // }
    
        // if (salary.from && salary.to && salary.from > salary.to) {
        //   sectionErrors['mainInfo.salary'] = 'Проверьте диапазон дохода';
        // }
    
        // if (!hideAddress && !address?.trim()) {
        //   sectionErrors['mainInfo.address'] = 'Добавьте адрес или включите опцию скрытия';
        // }
    
        if (!description || !description.replace(/<[^>]+>/g, '').trim()) {
          sectionErrors['mainInfo.description'] = 'Расскажите о вакансии';
        }
    
        if (!skills.length) {
          sectionErrors['mainInfo.skills'] = 'Добавьте ключевые навыки';
        }
        
        get().updateErrors(prevErrors, 'mainInfo', sectionErrors)
        return Object.keys(sectionErrors).length === 0;
    },
    
    validateContacts: (formData: CreateVacancyPayload, prevErrors: SectionErrors) => {
      // КОНТАКТЫ СКРЫТЫ НА НЕОПРЕДЕЛЕННОЕ ВРЕМЯ
        return true

        // const sectionErrors: SectionErrors = {};
        // const { managerName, email, phone } = formData.contacts;
        // const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
        // if (!managerName || !managerName.trim()) {
        //   sectionErrors['contacts.managerId'] = 'Введите имя менеджера';
        // }
    
        // if (!email.trim() || !emailRegex.test(email)) {
        //   sectionErrors['contacts.email'] = 'Введите корректный email';
        // }
    
        // if (!phone.trim()) {
        //   sectionErrors['contacts.phone'] = 'Укажите телефон';
        // }
    
        // get().updateErrors(prevErrors, 'contacts', sectionErrors)
        // return Object.keys(sectionErrors).length === 0;
    },

    validateAdditional: (formData: CreateVacancyPayload, prevErrors: SectionErrors) => {
      // "ДОПОЛНИТЕЛЬНО" СКРЫТО НА НЕОПРЕДЕЛЕННОЕ ВРЕМЯ

        return true
        // const sectionErrors: SectionErrors = {};
    
        // formData.additional.languages.forEach((language) => {
        //   if (!language.languageId) {
        //     sectionErrors[`additional.languages.${language.id}`] = 'Выберите язык';
        //   }
        // });
    
        // get().updateErrors(prevErrors, 'additional', sectionErrors)
        // return Object.keys(sectionErrors).length === 0;
    },

    validateSelection: (formData: CreateVacancyPayload, prevErrors: SectionErrors) => {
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
    
          // if (question.type === 'text' && !question.maxLength) {
          //   sectionErrors[`selection.question.${question.id}.maxLength`] = 'Укажите ограничение символов';
          // }
    
          if (question.type === 'single_choice' && (!question.options || question.options.filter((option) => option.trim()).length < 2)) {
            sectionErrors[`selection.question.${question.id}.options`] = 'Добавьте минимум два варианта ответа';
          }
    
          if ((question.type === 'single_choice' || question.type === 'boolean') && (!question.correctAnswers || !question.correctAnswers.length)) {
            sectionErrors[`selection.question.${question.id}.correctAnswers`] = 'Выберите правильные ответы';
          }

          console.log(question)
          if ((question.type === 'text' && (question.expectation == null || question.expectation.length == 0))) {
            sectionErrors[`selection.question.${question.id}.expectation`] = 'Вы не указали ожиданий от пользовательского ответа';
          }
        })
    
        get().updateErrors(prevErrors, 'selection', sectionErrors)
        return Object.keys(sectionErrors).length === 0;
    }
}))