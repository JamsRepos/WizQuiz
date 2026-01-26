import type { Question, Quiz, QuizLevel, UserAnswer } from './types';

export function shuffledIndices(len: number): number[] {
  const indices = Array.from({ length: len }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices;
}

/** Short mode = first half of the pool; full = all questions. */
export function selectQuestions(questions: Question[], level: QuizLevel): Question[] {
  if (level === 'full') return [...questions];
  const n = Math.max(1, Math.ceil(questions.length / 2));
  return questions.slice(0, n);
}

export function calculateScores(
  questions: Question[],
  answers: UserAnswer[],
  quiz: Quiz
): Record<string, number> {
  const scores: Record<string, number> = {};
  for (const key of Object.keys(quiz.results)) {
    scores[key] = 0;
  }
  for (const ua of answers) {
    const q = questions.find((x) => x.id === ua.questionId);
    if (!q || ua.answerIndex < 0 || ua.answerIndex >= q.answers.length) continue;
    const answer = q.answers[ua.answerIndex];
    for (const [key, pts] of Object.entries(answer.points)) {
      scores[key] = (scores[key] ?? 0) + pts;
    }
  }
  return scores;
}

export function getWinningResultKey(scores: Record<string, number>): string {
  let bestKey = '';
  let bestScore = -1;
  for (const [key, score] of Object.entries(scores)) {
    if (score > bestScore) {
      bestScore = score;
      bestKey = key;
    }
  }
  return bestKey || '';
}
