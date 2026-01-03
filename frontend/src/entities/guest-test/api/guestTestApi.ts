import type {
  ContactData,
  ResumeData,
  TestData,
  VerifyContactResponse,
  ImportHHResponse,
  SaveResumeResponse,
  SubmitTestResponse,
} from '../types';

// Base delay for mock responses (simulating network latency)
const MOCK_DELAY = 800;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Mock: Verify contact information
export const verifyContact = async (
  vacancyId: string,
  data: ContactData
): Promise<VerifyContactResponse> => {
  await delay(MOCK_DELAY);
  
  // Mock validation logic
  console.log('[Mock API] Verifying contact:', { vacancyId, data });
  
  // Simulate success
  return {
    success: true,
    message: 'Контактные данные успешно проверены',
  };
  
  // Simulate error (uncomment to test error handling)
  // return {
  //   success: false,
  //   message: 'Указанный email уже используется для этой вакансии',
  // };
};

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
};

// Mock: Save resume data
export const saveResume = async (
  vacancyId: string,
  data: ResumeData
): Promise<SaveResumeResponse> => {
  await delay(MOCK_DELAY);
  
  console.log('[Mock API] Saving resume:', { vacancyId, data });
  
  return {
    success: true,
    message: 'Резюме успешно сохранено',
  };
};

// Mock: Submit test and complete application
export const submitTest = async (
  vacancyId: string,
  data: TestData
): Promise<SubmitTestResponse> => {
  await delay(MOCK_DELAY * 1.5);
  
  console.log('[Mock API] Submitting test:', { vacancyId, data });
  
  // Simulate successful submission
  return {
    success: true,
    applicationId: `app-${Date.now()}`,
    message: 'Тест успешно отправлен! Спасибо за отклик.',
  };
  
  // Simulate error (uncomment to test error handling)
  // return {
  //   success: false,
  //   message: 'Ошибка при отправке теста. Попробуйте еще раз.',
  // };
};

// Note: validateToken is no longer needed since we use vacancyId directly
// Kept for backward compatibility if needed elsewhere
export const validateToken = async (token: string): Promise<{ valid: boolean; vacancyId?: string }> => {
  await delay(300);
  console.log('[Mock API] validateToken is deprecated, use vacancyId directly');
  return { valid: true, vacancyId: '1' };
};

