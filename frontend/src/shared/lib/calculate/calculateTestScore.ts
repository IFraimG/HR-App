import { Answer, checkAnswer, Question } from "@shared/lib"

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