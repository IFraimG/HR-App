
// Calculate total test score from test answers
export const calculateTotalTestScore = (testAnswers: any[] | null | undefined): number | null => {
    if (!testAnswers || !Array.isArray(testAnswers)) return null;
    return testAnswers.reduce((total, answer) => {
      return total + (answer.score || 0);
    }, 0);
};