import { useEffect, useRef } from 'react';
import { useQuiz } from '../../hooks/useQuiz';
import type { Quiz, QuizLevel, UserAnswer } from '../../data/types';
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
    selectAnswer,
  } = useQuiz(quiz, level ?? 'short', {
    initialCurrentIndex: initialProgress?.currentIndex,
    initialAnswers: initialProgress?.initialAnswers,
  });

  const onProgressChangeRef = useRef(onProgressChange);
  onProgressChangeRef.current = onProgressChange;

  useEffect(() => {
    if (isComplete && resultKey) onResult?.(resultKey);
  }, [isComplete, resultKey, onResult]);

  const answersStr = questions
    .slice(0, answers.length)
    .map((q) => answers.find((a) => a.questionId === q.id)?.answerIndex ?? 0)
    .join('');
  useEffect(() => {
    if (!level || answers.length === 0 || !answersStr) return;
    onProgressChangeRef.current?.({ level, answers: answersStr });
  }, [level, answersStr]);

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

  if (isComplete && resultKey && quiz.results[resultKey]) {
    const answerIndices = questions.map(
      (q) => answers.find((a) => a.questionId === q.id)?.answerIndex ?? 0
    );
    return (
      <ResultDisplay
        result={quiz.results[resultKey]}
        quizTitle={quiz.title}
        showShare
        shareParams={{
          quizId: quiz.id,
          level,
          resultKey,
          answerIndices,
        }}
        sharedAnswersView={{ questions, answerIndices }}
      />
    );
  }

  if (!currentQuestion) {
    return (
      <div className="text-center text-parchment-dim">
        <p>No questions available.</p>
        <Button variant="ghost" className="mt-4" onClick={() => navigate('/')}>
          Back to home
        </Button>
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
