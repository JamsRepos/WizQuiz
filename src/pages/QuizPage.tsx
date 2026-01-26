import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useState, useEffect, useMemo } from 'react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { PageContainer } from '../components/layout/PageContainer';
import { QuizContainer } from '../components/quiz/QuizContainer';
import { ResultDisplay } from '../components/quiz/ResultDisplay';
import { QUIZ_REGISTRY } from '../data/quizzes';
import {
  calculateScores,
  selectQuestions,
  shouldShowScoreBreakdown,
} from '../data/quizEngine';
import { usePageMeta, PAGE_META_DEFAULTS } from '../hooks/usePageMeta';
import type { Quiz, QuizLevel } from '../data/types';

function decodeAnswersParam(param: string | null): number[] | undefined {
  if (!param) return undefined;
  const arr = param.split('').map((c) => parseInt(c, 10));
  if (arr.some((n) => isNaN(n) || n < 0)) return undefined;
  return arr;
}

export function QuizPage() {
  const navigate = useNavigate();
  const { quizId, resultKey: resultKeyParam, level: levelPathParam } = useParams<{
    quizId: string;
    resultKey?: string;
    level?: string;
  }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const levelQueryParam = searchParams.get('level');
  const resultQuery = searchParams.get('result');
  const resultParam = resultKeyParam ?? resultQuery;
  const answersParam = searchParams.get('answers');
  const level: QuizLevel | null =
    levelPathParam === 'short' || levelPathParam === 'full'
      ? levelPathParam
      : levelQueryParam === 'short' || levelQueryParam === 'full'
        ? levelQueryParam
        : null;

  const decodedAnswers = useMemo(() => decodeAnswersParam(answersParam), [answersParam]);

  // Compute score breakdown whenever we have answers (own result or shared link with answers).
  // Show breakdown if the quiz opts in and criteria are met; breakdown=1 only affects share URLs.
  const sharedViewBreakdown = useMemo(() => {
    if (!quiz || !level || !decodedAnswers || decodedAnswers.length === 0)
      return { scores: null as Record<string, number> | null, showBreakdown: false };
    const questions = selectQuestions(quiz.questions, level);
    const indices = decodedAnswers.slice(0, questions.length);
    if (indices.length === 0) return { scores: null, showBreakdown: false };
    const initialAnswers = indices.map((answerIndex, i) => ({
      questionId: questions[i].id,
      answerIndex,
    }));
    const scores = calculateScores(questions, initialAnswers, quiz);
    const showBreakdown = shouldShowScoreBreakdown(quiz);
    return { scores, showBreakdown };
  }, [quiz, level, decodedAnswers]);

  const initialProgress = useMemo(() => {
    if (!quiz || !level || resultParam || !decodedAnswers?.length) return null;
    const questions = selectQuestions(quiz.questions, level);
    const indices = decodedAnswers.slice(0, questions.length);
    if (indices.length === 0) return null;
    const initialAnswers = indices.map((answerIndex, i) => ({
      questionId: questions[i].id,
      answerIndex,
    }));
    return { currentIndex: indices.length, initialAnswers };
  }, [quiz, level, resultParam, decodedAnswers]);

  useEffect(() => {
    if (!quizId || !QUIZ_REGISTRY[quizId]) {
      setQuiz(null);
      return;
    }
    QUIZ_REGISTRY[quizId]().then((m) => setQuiz(m.default));
  }, [quizId]);

  // When result is only in query (e.g. after completing short/full quiz), replace URL with
  // canonical path so social embeds work (/quiz/:id/result/:key/:level gets level-specific og:meta).
  useEffect(() => {
    if (!quizId || !resultQuery || resultKeyParam || !quiz?.results?.[resultQuery]) return;
    const levelForPath = levelQueryParam === 'short' || levelQueryParam === 'full' ? levelQueryParam : 'full';
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('result');
    nextParams.delete('level');
    const query = nextParams.toString();
    const path = `/quiz/${quizId}/result/${resultQuery}/${levelForPath}`;
    navigate(`${path}${query ? `?${query}` : ''}`, { replace: true });
  }, [quizId, resultQuery, resultKeyParam, levelQueryParam, quiz?.results, searchParams, navigate]);

  const handleLevelSelect = (l: QuizLevel) => {
    setSearchParams({ level: l });
  };

  const handleProgressChange = (params: { level: string; answers: string }) => {
    const next = new URLSearchParams({ level: params.level });
    if (params.answers) next.set('answers', params.answers);
    setSearchParams(next);
  };

  const handleResultFromUrl = (resultKey: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('result', resultKey);
      return next;
    });
  };

  const showStandaloneResult =
    quizId &&
    quiz &&
    resultParam &&
    Object.prototype.hasOwnProperty.call(quiz.results, resultParam);

  const [showShareOnResult, setShowShareOnResult] = useState(false);
  useEffect(() => {
    if (
      showStandaloneResult &&
      sessionStorage.getItem('wizquiz-just-completed') === '1'
    ) {
      sessionStorage.removeItem('wizquiz-just-completed');
      setShowShareOnResult(true);
    }
  }, [showStandaloneResult]);

  const pageMeta = useMemo(() => {
    if (!quiz) {
      return {
        title: PAGE_META_DEFAULTS.title,
        description: PAGE_META_DEFAULTS.description,
        url: PAGE_META_DEFAULTS.url,
      };
    }
    if (showStandaloneResult && resultParam && quiz.results[resultParam]) {
      const resultName = quiz.results[resultParam].name;
      const levelLabel = level ?? 'short';
      return {
        title: `I just completed the ${levelLabel} ${quiz.title} quiz! | WizQuiz`,
        description: `I got ${resultName} in the ${levelLabel} ${quiz.title} quiz. What about you? Take the quiz at WizQuiz.`,
      };
    }
    return {
      title: `${quiz.title} Quiz | WizQuiz`,
      description: quiz.description,
    };
  }, [quiz, showStandaloneResult, resultParam, level]);
  usePageMeta(pageMeta);

  return (
    <PageContainer>
      <Header />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-8">
        {showStandaloneResult ? (
          <ResultDisplay
            result={quiz.results[resultParam]}
            quizTitle={quiz.title}
            showShare={showShareOnResult}
            shareParams={{
              quizId: quizId!,
              level: level ?? 'short',
              resultKey: resultParam,
              answerIndices: decodedAnswers ?? undefined,
            }}
            sharedAnswersView={
              decodedAnswers && decodedAnswers.length > 0
                ? (() => {
                    const questions = selectQuestions(quiz.questions, level ?? 'short');
                    const indices = decodedAnswers.slice(0, questions.length);
                    return indices.length > 0 ? { questions, answerIndices: indices } : undefined;
                  })()
                : undefined
            }
            scores={sharedViewBreakdown.showBreakdown ? sharedViewBreakdown.scores : null}
            allResults={sharedViewBreakdown.showBreakdown ? quiz.results : undefined}
            showBreakdown={sharedViewBreakdown.showBreakdown}
          />
        ) : (
          <QuizContainer
            quiz={quiz}
            level={level}
            onLevelSelect={handleLevelSelect}
            onResult={handleResultFromUrl}
            onProgressChange={handleProgressChange}
            initialProgress={initialProgress ?? undefined}
          />
        )}
      </main>
      <Footer />
    </PageContainer>
  );
}
