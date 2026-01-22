import { symbolsConstraints } from "@shared/config/symbolsConstraints";
import { COVER_LETTER_OPTIONS, createLanguageEntry, CreateVacancyPayload } from "@entities/vacancy";

export const defaultFormDataVacancy: CreateVacancyPayload = {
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
}