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
  return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
}
