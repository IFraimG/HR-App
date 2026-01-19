
export interface DataFromLogsForSupport {
    candidate: {
        about_me: string
        description_experience: string
        experience: number
        skills: string
    },
    vacancy: {
        title: string
        description: string
        skills: string
    },
    test: {
        questions: [{
            question: string
            expectation: string
            answer: string
        }]
    }
}

export interface LogsForSupport {
    vacancy: number
    resume: number
    result: string
    url: string
    request_data: DataFromLogsForSupport
}