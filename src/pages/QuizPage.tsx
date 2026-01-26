import { useParams, useSearchParams } from 'react-router-dom';
import { useState, useEffect, useMemo } from 'react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { PageContainer } from '../components/layout/PageContainer';
import { QuizContainer } from '../components/quiz/QuizContainer';
import { ResultDisplay } from '../components/quiz/ResultDisplay';
import { QUIZ_REGISTRY } from '../data/quizzes';
import { selectQuestions } from '../data/quizEngine';
import type { Quiz, QuizLevel } from '../data/types';

function decodeAnswersParam(param: string | null): number[] | undefined {
  if (!param) return undefined;
  const arr = param.split('').map((c) => parseInt(c, 10));
  if (arr.some((n) => isNaN(n) || n < 0)) return undefined;
  return arr;
}

export function QuizPage() {
  const { quizId } = useParams<{ quizId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const levelParam = searchParams.get('level');
  const resultParam = searchParams.get('result');
  const answersParam = searchParams.get('answers');
  const level: QuizLevel | null =
    levelParam === 'short' || levelParam === 'full' ? levelParam : null;

  const decodedAnswers = useMemo(() => decodeAnswersParam(answersParam), [answersParam]);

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

  return (
    <PageContainer>
      <Header />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-8">
        {showStandaloneResult ? (
          <ResultDisplay
            result={quiz.results[resultParam]}
            quizTitle={quiz.title}
            showShare
            shareParams={{
              quizId: quizId!,
              level: level ?? 'short',
              resultKey: resultParam,
              answerIndices: decodedAnswers,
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
