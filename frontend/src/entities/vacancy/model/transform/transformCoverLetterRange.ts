
// Преобразование диапазона слов для сопроводительного письма
export const transformCoverLetterRange = (testData?: Record<string, any>): { minWords: number; maxWords: number } => {
    if (testData?.cover_letter_range) {
      return {
        minWords: testData.cover_letter_range.min_words || 80,
        maxWords: testData.cover_letter_range.max_words || 150,
      };
    }
    
    // Попытка извлечь из cover_letter_template
    // По умолчанию возвращаем стандартные значения
    return {
      minWords: 80,
      maxWords: 150,
    };
};