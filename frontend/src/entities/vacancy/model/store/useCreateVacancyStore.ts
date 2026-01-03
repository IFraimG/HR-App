import { VacancyTestQuestion, CreateVacancyPayload } from '../../types';
import { VacancyCoverLetterRange, 
    VacancyCurrency, 
    VacancyEmploymentType, 
    VacancyExperienceLevel, 
    VacancyLanguageProficiency, 
    VacancyLanguageRequirement, 
    VacancyQuestionType } from '@entities/vacancy/types';
import { create } from 'zustand'

export type SectionKey = 'mainInfo' | 'contacts' | 'additional' | 'selection';

export interface SectionErrors {
    [key: string]: string;
}

export const generateLocalId = (): string => Math.random().toString(36).slice(2, 9)

export const createLanguageEntry = (): VacancyLanguageRequirement => ({
    id: generateLocalId(),
    languageId: '',
    proficiency: 'basic',
})

export const COVER_LETTER_OPTIONS: { label: string; range: VacancyCoverLetterRange }[] = [
    { label: '60–100', range: { minWords: 60, maxWords: 100 } },
    { label: '100–150', range: { minWords: 100, maxWords: 150 } },
    { label: '150–200', range: { minWords: 150, maxWords: 200 } },
]

export const BOOLEAN_CHOICES: string[] = ['Да', 'Нет']


type CreateVacancyState = {
    CITY_OPTIONS: string[]
    EXPERIENCE_OPTIONS: { value: VacancyExperienceLevel; label: string }[]
    EMPLOYMENT_OPTIONS: { value: VacancyEmploymentType; label: string }[]
    PROFICIENCY_OPTIONS: { value: VacancyLanguageProficiency; label: string }[]
    CURRENCY_OPTIONS: { value: VacancyCurrency; label: string }[]
    QUESTION_TYPES: { value: VacancyQuestionType; label: string }[]
    SECTION_CONFIG: { key: SectionKey; title: string; subtitle?: string }[]
    errors: SectionErrors
    formData: CreateVacancyPayload
}

type CreateVacancyAction = {
    createQuestion: (type: VacancyQuestionType) => VacancyTestQuestion
    updateErrors: (prev: SectionErrors, section: SectionKey, sectionErrors: SectionErrors) => any
    setFormData: (newFormData: CreateVacancyPayload) => any,
    // handleQuestionFDtoStore: (questionId: string, type: VacancyQuestionType) =>CreateVacancyPayload
}

type CreateVacancyStore = CreateVacancyState & CreateVacancyAction

export const useCreateVacancyStore = create<CreateVacancyStore>((set) => ({ 
    CITY_OPTIONS: ['Москва', 'Санкт-Петербург', 'Новосибирск', 'Екатеринбург', 'Казань'],
    EXPERIENCE_OPTIONS: [
        { value: 'no_experience', label: 'нет опыта' },
        { value: 'intern', label: 'стажер' },
        { value: 'one_three', label: 'от 1 года до 3 лет' },
        { value: 'three_six', label: 'от 3 до 6 лет' },
        { value: 'six_plus', label: 'более 6 лет' },
    ],
      
    EMPLOYMENT_OPTIONS: [
        { value: 'full_time', label: 'Полная занятость' },
        { value: 'part_time', label: 'Частичная занятость' },
        { value: 'project', label: 'Проектная работа или разовое задание' },
        { value: 'volunteer', label: 'Волонтерство' },
        { value: 'internship', label: 'Стажировка' },
    ],

    PROFICIENCY_OPTIONS: [
        { value: 'basic', label: 'Начальный' },
        { value: 'intermediate', label: 'Средний' },
        { value: 'advanced', label: 'Продвинутый' },
    ],
      
    CURRENCY_OPTIONS: [
        { value: 'RUB', label: 'RUB' },
        { value: 'USD', label: 'USD' },
        { value: 'EUR', label: 'EUR' },
    ],

    QUESTION_TYPES: [
        { value: 'single_choice', label: 'Один вариант' },
        { value: 'boolean', label: 'Да / Нет' },
        { value: 'text', label: 'Текст' },
        { value: 'number', label: 'Число' },
    ],
    

    createQuestion: (type: VacancyQuestionType) => {
        const vacancyTestQuestion: VacancyTestQuestion = {
            id: generateLocalId(),
            title: '',
            type,
            score: 0,
            correctAnswers: [],
        }
        if (type === 'text') {
            return {
                ...vacancyTestQuestion,
                maxLength: 300,
            };
        }

        if (type === 'number') {
            return vacancyTestQuestion
        }

        if (type === 'boolean') {
            return {
                ...vacancyTestQuestion,
                options: [...BOOLEAN_CHOICES],
                correctAnswers: ['Да'],
            };
        }

        return {
            ...vacancyTestQuestion,
            options: ['', ''],
        };
    },
    SECTION_CONFIG: [
        { key: 'mainInfo', title: 'Основная информация' },
        {
            key: 'contacts',
            title: 'Контактные данные',
            subtitle:
            'Соискатель увидит данные менеджера только после того, как получит приглашение на следующий этап.',
        },
        { key: 'additional', title: 'Дополнительно' },
        { key: 'selection', title: 'Конструктор теста. Отбор участников' },
    ],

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
                maxLength: 300,
                score: 0,
            },
            ],
        },
    },
    setFormData: (newFormData: CreateVacancyPayload) => set((state) => ({
        ...state, formData: {...state.formData, ...newFormData} 
    })),

    
}))