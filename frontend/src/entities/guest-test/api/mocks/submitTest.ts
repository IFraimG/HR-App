// NOT USED
// import { SubmitTestResponse, TestData } from "@entities/guest-test";

// // Base delay for mock responses (simulating network latency)
// const MOCK_DELAY = 800;

// const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));


// // Mock: Submit test and complete application
// const submitTest = async (
//     vacancyId: string,
//     data: TestData
//   ): Promise<SubmitTestResponse> => {
//     await delay(MOCK_DELAY * 1.5);
    
//     console.log('[Mock API] Submitting test:', { vacancyId, data });
    
//     // Simulate successful submission
//     return {
//       success: true,
//       applicationId: `app-${Date.now()}`,
//       message: 'Тест успешно отправлен! Спасибо за отклик.',
//     };
    
//     // Simulate error (uncomment to test error handling)
//     // return {
//     //   success: false,
//     //   message: 'Ошибка при отправке теста. Попробуйте еще раз.',
//     // };
// }