import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui/Button';
import type { QuizResult } from '../../data/types';
import { getScoreBreakdown } from '../../data/quizEngine';
import { buildShareUrl, type ShareParams, type SharedAnswersView } from '../../utils/shareUrl';

interface ResultDisplayProps {
  result: QuizResult;
  quizTitle: string;
  showShare?: boolean;
  shareParams?: ShareParams;
  sharedAnswersView?: SharedAnswersView;
  scores?: Record<string, number> | null;
  allResults?: Record<string, QuizResult>;
  showBreakdown?: boolean;
}

export function ResultDisplay({
  result,
  quizTitle,
  showShare = false,
  shareParams,
  sharedAnswersView,
  scores = null,
  allResults,
  showBreakdown = false,
}: ResultDisplayProps) {
  const [copied, setCopied] = useState(false);
  const [includeAnswers, setIncludeAnswers] = useState(true);
  const [includeBreakdown, setIncludeBreakdown] = useState(true);
  const [showAnswersExpanded, setShowAnswersExpanded] = useState(false);

  const hasAnswerIndices =
    shareParams?.answerIndices && shareParams.answerIndices.length > 0;

  const breakdownItems = useMemo(
    () => (scores && Object.keys(scores).length > 0 ? getScoreBreakdown(scores) : []),
    [scores]
  );
  const canShowBreakdown =
    showBreakdown && scores && allResults && breakdownItems.length > 0;
  const winningResultKey = shareParams?.resultKey ?? '';

  const withAnswers = includeAnswers && !!hasAnswerIndices;
  const withBreakdown = Boolean(
    canShowBreakdown && withAnswers && includeBreakdown
  );

  const handleShare = async () => {
    const url = shareParams
      ? buildShareUrl(shareParams, withAnswers, withBreakdown)
      : window.location.href;
    const title = `I got ${result.name} on ${quizTitle}!`;
    const text = `I was sorted into ${result.name} on ${quizTitle}. Take the quiz and discover your house!`;

    try {
      if (navigator.share) {
        await navigator.share({ title, text, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      if (!(err instanceof Error) || err.name !== 'AbortError') {
        try {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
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

      {canShowBreakdown && (
        <div
          className="rounded-xl bg-castle-light/90 backdrop-blur border border-gold-muted/40 shadow-xl overflow-hidden"
          data-testid="score-breakdown"
        >
          <div className="px-4 py-3 border-b border-gold-muted/40">
            <span className="font-heading text-gold-light">Score breakdown</span>
          </div>
          <ul className="divide-y divide-gold-muted/20 px-4 py-2">
            {breakdownItems.map(({ resultKey, percent }) => {
              const r = allResults![resultKey];
              const isWinner = resultKey === winningResultKey;
              return (
                <li
                  key={resultKey}
                  className="py-2 flex items-center justify-between gap-3"
                >
                  <span
                    className={`text-sm ${isWinner ? 'font-semibold' : 'text-parchment-dim'}`}
                    style={isWinner ? { color: r?.color ?? result.color } : undefined}
                  >
                    {r?.name ?? resultKey}
                  </span>
                  <span
                    className={`text-sm tabular-nums ${isWinner ? 'font-semibold' : 'text-parchment-dim'}`}
                    style={isWinner ? { color: r?.color ?? result.color } : undefined}
                  >
                    {percent}%
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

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
        <div className="rounded-xl bg-castle-light/90 backdrop-blur border border-gold-muted/40 shadow-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-gold-muted/40">
            <span className="font-heading text-gold-light">Share</span>
          </div>
          <div className="p-4 space-y-3">
            <label className="flex items-center gap-3 cursor-pointer text-parchment text-sm group">
              <span className="relative flex h-5 w-5 flex-shrink-0">
                <input
                  type="checkbox"
                  checked={includeAnswers}
                  onChange={(e) => {
                    setIncludeAnswers(e.target.checked);
                    if (!e.target.checked) setIncludeBreakdown(false);
                  }}
                  disabled={!hasAnswerIndices}
                  className="peer sr-only focus:outline-none"
                />
                <span
                  className="absolute inset-0 rounded border-2 border-gold-muted bg-castle-mid transition-colors
                    peer-focus-visible:ring-2 peer-focus-visible:ring-gold peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-castle-mid
                    peer-checked:border-gold peer-checked:bg-gold
                    peer-disabled:opacity-50 peer-disabled:cursor-not-allowed"
                />
                <svg
                  className="absolute inset-0 m-auto h-3 w-3 text-castle opacity-0 transition-opacity peer-checked:opacity-100 pointer-events-none"
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="M2 6l3 3 5-6" />
                </svg>
              </span>
              <span>Include my answers</span>
            </label>
            {canShowBreakdown && (
              <label
                className={`flex items-center gap-3 text-sm group ${
                  hasAnswerIndices && includeAnswers
                    ? 'cursor-pointer text-parchment'
                    : 'cursor-not-allowed text-parchment-dim'
                }`}
              >
                <span className="relative flex h-5 w-5 flex-shrink-0">
                  <input
                    type="checkbox"
                    checked={includeBreakdown}
                    onChange={(e) => setIncludeBreakdown(e.target.checked)}
                    disabled={!hasAnswerIndices || !includeAnswers}
                    className="peer sr-only focus:outline-none"
                  />
                  <span
                    className="absolute inset-0 rounded border-2 border-gold-muted bg-castle-mid transition-colors
                      peer-focus-visible:ring-2 peer-focus-visible:ring-gold peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-castle-mid
                      peer-checked:border-gold peer-checked:bg-gold
                      peer-disabled:opacity-50 peer-disabled:cursor-not-allowed"
                  />
                  <svg
                    className="absolute inset-0 m-auto h-3 w-3 text-castle opacity-0 transition-opacity peer-checked:opacity-100 pointer-events-none"
                    viewBox="0 0 12 12"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <path d="M2 6l3 3 5-6" />
                  </svg>
                </span>
                <span>Include score breakdown</span>
              </label>
            )}
            <Button
              variant="secondary"
              onClick={handleShare}
              className="w-full mt-2"
            >
              {copied ? 'Link copied!' : 'Copy link'}
            </Button>
          </div>
        </div>
      )}
    </motion.div>
  );
}
