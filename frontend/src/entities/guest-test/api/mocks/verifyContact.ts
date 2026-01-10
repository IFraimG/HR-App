import { ContactData, VerifyContactResponse } from "@entities/guest-test";

// Base delay for mock responses (simulating network latency)
const MOCK_DELAY = 800;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));


// Mock: Verify contact information
export const verifyContact = async (
    testId: number,
    data: ContactData
  ): Promise<VerifyContactResponse> => {
    await delay(MOCK_DELAY);
    
    // Mock validation logic
    console.log('[Mock API] Verifying contact:', { testId, data });
    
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
}