import { Question } from "@shared/lib"

export function checkAnswer(
    question: Question,
    value: string | string[] | boolean | number,
    correctAnswers: string[]
  ): boolean {
    switch (question.type) {
      case 'single_choice':
        return correctAnswers.includes(String(value));
  
      case 'multiple_choice': {
        if (!Array.isArray(value)) return false;
        const sortedValue = [...value].sort();
        const sortedCorrect = [...correctAnswers].sort();
        return (
          sortedValue.length === sortedCorrect.length &&
          sortedValue.every((v, i) => v === sortedCorrect[i])
        );
      }
  
      case 'boolean':
        return correctAnswers.includes(String(value));
  
      case 'number':
        return correctAnswers.includes(String(value));
  
      default:
        return false;
    }
}
  