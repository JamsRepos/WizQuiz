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
  const keys = Object.keys(scores);
  if (keys.length === 0) return '';
  let bestKey = keys[0];
  let bestScore = scores[keys[0]] ?? -1;
  for (let i = 1; i < keys.length; i++) {
    const key = keys[i];
    const score = scores[key] ?? 0;
    if (score > bestScore) {
      bestScore = score;
      bestKey = key;
    }
  }
  return bestKey;
}

export interface ScoreBreakdownItem {
  resultKey: string;
  percent: number;
}

/** Converts raw scores to percentages (each / total × 100), sorted by percent descending. */
export function getScoreBreakdown(scores: Record<string, number>): ScoreBreakdownItem[] {
  const total = Object.values(scores).reduce((a, b) => a + b, 0);
  if (total === 0) {
    return Object.keys(scores).map((resultKey) => ({ resultKey, percent: 0 }));
  }
  const items: ScoreBreakdownItem[] = Object.entries(scores).map(([resultKey, score]) => ({
    resultKey,
    percent: Math.round((score / total) * 1000) / 10,
  }));
  items.sort((a, b) => b.percent - a.percent);
  return items;
}

/** Returns true only if the quiz has score breakdown enabled. */
export function shouldShowScoreBreakdown(quiz: Quiz): boolean {
  return quiz.showScoreBreakdown === true;
}
