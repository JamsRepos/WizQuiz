import { useEffect, useRef } from 'react';
import { useQuiz } from '../../hooks/useQuiz';
import type { Quiz, QuizLevel, UserAnswer } from '../../data/types';
import { shouldShowScoreBreakdown } from '../../data/quizEngine';
import { LevelSelector } from './LevelSelector';
import { QuestionCard } from './QuestionCard';
import { ResultDisplay } from './ResultDisplay';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { Button } from '../ui/Button';
import { useNavigate } from 'react-router-dom';

export interface QuizInitialProgress {
  currentIndex: number;
  initialAnswers: UserAnswer[];
}

interface QuizContainerProps {
  quiz: Quiz | null;
  level: QuizLevel | null;
  onLevelSelect: (level: QuizLevel) => void;
  onResult?: (resultKey: string) => void;
  onProgressChange?: (params: { level: string; answers: string }) => void;
  initialProgress?: QuizInitialProgress | null;
}

export function QuizContainer({
  quiz,
  level,
  onLevelSelect,
  onResult,
  onProgressChange,
  initialProgress,
}: QuizContainerProps) {
  const navigate = useNavigate();
  const {
    questions,
    currentIndex,
    currentQuestion,
    currentDisplayOrder,
    selectedAnswerIndex,
    isComplete,
    resultKey,
    answers,
    scores,
    selectAnswer,
    recoverToLastQuestion,
  } = useQuiz(quiz, level ?? 'short', {
    initialCurrentIndex: initialProgress?.currentIndex,
    initialAnswers: initialProgress?.initialAnswers,
  });

  const onProgressChangeRef = useRef(onProgressChange);
  onProgressChangeRef.current = onProgressChange;

  useEffect(() => {
    if (!isComplete || !quiz) return;
    const key =
      resultKey && quiz.results[resultKey]
        ? resultKey
        : Object.keys(quiz.results)[0];
    if (key && quiz.results[key]) {
      sessionStorage.setItem('wizquiz-just-completed', '1');
      onResult?.(key);
    }
  }, [isComplete, resultKey, onResult, quiz]);

  const answersStr = questions
    .slice(0, answers.length)
    .map((q) => answers.find((a) => a.questionId === q.id)?.answerIndex ?? 0)
    .join('');
  useEffect(() => {
    if (!level || answers.length === 0 || !answersStr) return;
    onProgressChangeRef.current?.({ level, answers: answersStr });
  }, [level, answersStr, answers.length]);

  if (!quiz) {
    return (
      <div className="flex justify-center items-center min-h-[40vh]">
        <LoadingSpinner />
      </div>
    );
  }

  if (!level) {
    return <LevelSelector quizTitle={quiz.title} totalQuestions={quiz.questions.length} onSelect={onLevelSelect} />;
  }

  const effectiveResultKey =
    resultKey && quiz.results[resultKey]
      ? resultKey
      : Object.keys(quiz.results)[0];
  if (isComplete && effectiveResultKey && quiz.results[effectiveResultKey]) {
    const answerIndices = questions.map(
      (q) => answers.find((a) => a.questionId === q.id)?.answerIndex ?? 0
    );
    const showBreakdown = shouldShowScoreBreakdown(quiz);
    return (
      <ResultDisplay
        result={quiz.results[effectiveResultKey]}
        quizTitle={quiz.title}
        showShare
        shareParams={{
          quizId: quiz.id,
          level,
          resultKey: effectiveResultKey,
          answerIndices,
        }}
        sharedAnswersView={{ questions, answerIndices }}
        scores={scores ?? null}
        allResults={quiz.results}
        showBreakdown={showBreakdown}
      />
    );
  }

  if (!currentQuestion) {
    const stuck = questions.length > 0 && answers.length < questions.length;
    return (
      <div className="text-center text-parchment-dim">
        <p>{stuck ? 'Something went wrong—you can resume the quiz.' : 'No questions available.'}</p>
        <div className="mt-4 flex flex-col sm:flex-row gap-3 justify-center">
          {stuck && (
            <Button variant="primary" onClick={recoverToLastQuestion}>
              Resume quiz
            </Button>
          )}
          <Button variant="ghost" onClick={() => navigate('/')}>
            Back to home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <QuestionCard
      question={currentQuestion}
      currentIndex={currentIndex}
      total={questions.length}
      onSelectAnswer={selectAnswer}
      accentColor={resultKey ? quiz.results[resultKey]?.color : undefined}
      selectedAnswerIndex={selectedAnswerIndex}
      displayOrder={currentDisplayOrder}
    />
  );
}
