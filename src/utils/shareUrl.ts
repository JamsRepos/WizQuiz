import type { Question } from '../data/types';

export interface ShareParams {
  quizId: string;
  level: string;
  resultKey: string;
  answerIndices?: number[];
}

export interface SharedAnswersView {
  questions: Question[];
  answerIndices: number[];
}

export function buildShareSearchParams(
  level: string,
  resultKey: string,
  includeAnswers: boolean,
  answerIndices?: number[],
  includeBreakdown?: boolean
): URLSearchParams {
  const params = new URLSearchParams({ level, result: resultKey });
  const withAnswers = includeAnswers && answerIndices && answerIndices.length > 0;
  if (withAnswers) {
    params.set('answers', answerIndices!.join(''));
  }
  if (includeBreakdown && withAnswers) {
    params.set('breakdown', '1');
  }
  return params;
}

export function buildShareUrl(
  shareParams: ShareParams,
  includeAnswers: boolean,
  includeBreakdown?: boolean
): string {
  const params = buildShareSearchParams(
    shareParams.level,
    shareParams.resultKey,
    includeAnswers,
    shareParams.answerIndices,
    includeBreakdown
  );
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '') || '';
  const path = `${base}/quiz/${shareParams.quizId}/result/${shareParams.resultKey}/${shareParams.level}`;
  params.delete('result');
  params.delete('level');
  const query = params.toString();
  const origin = window.location.origin;
  return query ? `${origin}${path}?${query}` : `${origin}${path}`;
}
