import { ResumeData, SaveResumeResponse } from "@entities/guest-test";

// Base delay for mock responses (simulating network latency)
const MOCK_DELAY = 800;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));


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
}