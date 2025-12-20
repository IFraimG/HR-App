import type { Question, Answer } from '../types';

export function calculateTestScore(
  questions: Question[],
  answers: Answer[]
): { score: number; maxScore: number; percentage: number } {
  let score = 0;
  let maxScore = 0;

  for (const question of questions) {
    maxScore += question.score;

    const answer = answers.find((a) => a.questionId === question.id);
    if (!answer) continue;

    // Text questions are not auto-gradable
    if (question.type === 'text') continue;

    const correctAnswers = question.correct_answers;
    if (!correctAnswers || correctAnswers.length === 0) continue;

    const isCorrect = checkAnswer(question, answer.value, correctAnswers);
    if (isCorrect) {
      score += question.score;
    }
  }

  const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;

  return { score, maxScore, percentage };
}

function checkAnswer(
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
