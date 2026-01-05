

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Note: validateToken is no longer needed since we use vacancyId directly
// Kept for backward compatibility if needed elsewhere
export const validateToken = async (token: string): Promise<{ valid: boolean; vacancyId?: string }> => {
  await delay(300);
  console.log('[Mock API] validateToken is deprecated, use vacancyId directly');
  return { valid: true, vacancyId: '1' };
};
