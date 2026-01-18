import { VacancyTestQuestion } from "@entities/vacancy"
import { symbolsConstraints } from "@shared/config/symbolsConstraints";


// Преобразование вопросов из test_data в формат фронтенда
export const transformQuestions = (testData?: Record<string, any>): VacancyTestQuestion[] => {
    if (!testData?.questions || !Array.isArray(testData.questions)) {
      return [];
    }
    
    return testData.questions.map((q: any, index: number) => ({
      id: q.id || `q-${index}-${Date.now()}`,
      title: q.title || '',
      type: q.type || 'text',
      score: q.score || 0,
      options: q.options || [],
      correctAnswers: q.correct_answers || [],
      expectation: q.expectation,
      maxLength: symbolsConstraints.vacancyQuestionTitle,
    }));
  };
  