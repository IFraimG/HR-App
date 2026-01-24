import { VacancyTestQuestion } from "../schemas";

export const transformQuestionWithRealValues = (question: VacancyTestQuestion) => {
    if (!question.correctAnswers || question.correctAnswers.length === 0) {
        return question;
    }
      
    const realAnswers = question.correctAnswers.map((answer) => {
        const match = answer.match(/^__idx(\d+)__(.*)$/);
        if (match && match[2] !== undefined) {
          // Извлекаем реальное значение из маркера
          return match[2];
        }
        return answer;
    }).filter((answer): answer is string => answer !== undefined);
      
    return { ...question, correctAnswers: realAnswers };
}