import { ImportHHResponse, ResumeData } from "@entities/guest-test";

// Base delay for mock responses (simulating network latency)
const MOCK_DELAY = 800;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));


// Mock: Import resume from HH.ru
export const importFromHH = async (
    vacancyId: string,
    hhAuthCode?: string
  ): Promise<ImportHHResponse> => {
    await delay(MOCK_DELAY * 2); // Longer delay for OAuth flow
    
    console.log('[Mock API] Importing from HH:', { vacancyId, hhAuthCode });
    
    // Simulate successful import with sample data
    const mockResumeData: ResumeData = {
      positionTitle: 'Frontend Developer',
      salary: {
        mode: 'gross',
        from: 150000,
        to: 200000,
        currency: 'RUB',
      },
      employmentType: 'full-time',
      phone: '+7 (999) 123-45-67',
      email: 'john.doe@example.com',
      about: 'Опытный фронтенд-разработчик с 5+ годами коммерческого опыта. Специализируюсь на React, TypeScript, и современных веб-технологиях.',
      citizenship: 'Российская Федерация',
      education: {
        level: 'bachelor',
        institution: 'МГУ имени М.В. Ломоносова',
        faculty: 'Факультет вычислительной математики и кибернетики',
        specialization: 'Прикладная математика и информатика',
        graduationYear: 2018,
      },
      skills: ['React', 'TypeScript', 'JavaScript', 'Node.js', 'Next.js', 'Tailwind CSS', 'Git'],
      languages: [
        {
          id: 'lang-1',
          languageId: '1', // Assuming Russian
          proficiency: 'advanced',
        },
        {
          id: 'lang-2',
          languageId: '2', // Assuming English
          proficiency: 'intermediate',
        },
      ],
      experiences: [
        {
          id: 'exp-1',
          companyName: 'Tech Company LLC',
          position: 'Senior Frontend Developer',
          city: 'Москва',
          startDate: '2021-03',
          endDate: '',
          isCurrentJob: true,
          description: 'Разработка и поддержка корпоративного веб-приложения на React. Участие в архитектурных решениях, code review, менторинг junior-разработчиков.',
        },
        {
          id: 'exp-2',
          companyName: 'Startup Inc',
          position: 'Frontend Developer',
          city: 'Москва',
          startDate: '2018-06',
          endDate: '2021-02',
          isCurrentJob: false,
          description: 'Разработка SaaS-платформы с нуля. Внедрение современного стека технологий, оптимизация производительности.',
        },
      ],
    };
    
    return {
      success: true,
      resumeData: mockResumeData,
    };
    
    // Simulate error (uncomment to test error handling)
    // return {
    //   success: false,
    //   error: 'Не удалось импортировать резюме из HH.ru. Попробуйте заполнить вручную.',
    // };
}