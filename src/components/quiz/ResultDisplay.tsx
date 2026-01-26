import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui/Button';
import type { QuizResult } from '../../data/types';
import type { Question } from '../../data/types';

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
  answerIndices?: number[]
): URLSearchParams {
  const params = new URLSearchParams({ level, result: resultKey });
  if (includeAnswers && answerIndices && answerIndices.length > 0) {
    params.set('answers', answerIndices.join(''));
  }
  return params;
}

function buildShareUrl(shareParams: ShareParams, includeAnswers: boolean): string {
  const params = buildShareSearchParams(
    shareParams.level,
    shareParams.resultKey,
    includeAnswers,
    shareParams.answerIndices
  );
  return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
}

interface ResultDisplayProps {
  result: QuizResult;
  quizTitle: string;
  showShare?: boolean;
  shareParams?: ShareParams;
  sharedAnswersView?: SharedAnswersView;
}

export function ResultDisplay({
  result,
  quizTitle,
  showShare = false,
  shareParams,
  sharedAnswersView,
}: ResultDisplayProps) {
  const [copiedKind, setCopiedKind] = useState<'only' | 'with-answers' | null>(null);
  const [showAnswersExpanded, setShowAnswersExpanded] = useState(false);

  const hasAnswerIndices =
    shareParams?.answerIndices && shareParams.answerIndices.length > 0;

  const handleShare = async (includeAnswers: boolean) => {
    const url = shareParams
      ? buildShareUrl(shareParams, includeAnswers && !!hasAnswerIndices)
      : window.location.href;
    const title = `I got ${result.name} on ${quizTitle}!`;
    const text = `I was sorted into ${result.name} on ${quizTitle}. Take the quiz and discover your house!`;

    try {
      if (navigator.share) {
        await navigator.share({ title, text, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopiedKind(includeAnswers ? 'with-answers' : 'only');
        setTimeout(() => setCopiedKind(null), 2000);
      }
    } catch (err) {
      if (!(err instanceof Error) || err.name !== 'AbortError') {
        try {
          await navigator.clipboard.writeText(url);
          setCopiedKind(includeAnswers ? 'with-answers' : 'only');
          setTimeout(() => setCopiedKind(null), 2000);
        } catch {
          /* clipboard unavailable */
        }
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="max-w-xl mx-auto space-y-6"
    >
      <div
        className="rounded-xl bg-castle-light/90 backdrop-blur border-2 p-6 shadow-xl text-center"
        style={{ borderColor: result.color }}
      >
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="font-heading text-3xl md:text-4xl"
          style={{ color: result.color }}
        >
          {result.name}
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="mt-4 text-parchment-dim leading-relaxed"
        >
          {result.description}
        </motion.p>
      </div>

      {sharedAnswersView && sharedAnswersView.questions.length > 0 && (
        <div className="rounded-xl bg-castle-light/90 backdrop-blur border border-gold-muted/40 shadow-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowAnswersExpanded((v) => !v)}
            className="w-full px-4 py-3 flex items-center justify-between text-left text-parchment hover:bg-castle-mid/50 transition-colors"
          >
            <span className="font-heading text-gold-light">Your answers</span>
            <span className="text-parchment-dim text-sm">
              {showAnswersExpanded ? 'Hide' : 'Show'}
            </span>
          </button>
          {showAnswersExpanded && (
            <ul className="border-t border-gold-muted/40 divide-y divide-gold-muted/20 px-4 py-2 max-h-64 overflow-y-auto">
              {sharedAnswersView.questions.map((q, i) => {
                const idx = sharedAnswersView.answerIndices[i];
                const answerText =
                  typeof idx === 'number' && q.answers[idx]
                    ? q.answers[idx].text
                    : '—';
                return (
                  <li key={q.id} className="py-2 text-sm">
                    <p className="text-parchment-dim line-clamp-1">{q.text}</p>
                    <p className="text-gold-light mt-0.5">{answerText}</p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {showShare && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button
            variant="secondary"
            onClick={() => handleShare(false)}
            className="w-full sm:w-auto min-w-[160px]"
          >
            {copiedKind === 'only' ? 'Link copied!' : 'Share result only'}
          </Button>
          <Button
            variant="secondary"
            onClick={() => handleShare(true)}
            disabled={!hasAnswerIndices}
            className="w-full sm:w-auto min-w-[160px]"
          >
            {copiedKind === 'with-answers' ? 'Link copied!' : 'Share with answers'}
          </Button>
        </div>
      )}
    </motion.div>
  );
}
