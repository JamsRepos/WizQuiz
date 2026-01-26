import { useCallback, useMemo, useRef, useState } from 'react';
import type { Quiz, QuizLevel, UserAnswer } from '../data/types';
import { calculateScores, getWinningResultKey, selectQuestions, shuffledIndices } from '../data/quizEngine';

export interface UseQuizOptions {
  initialCurrentIndex?: number;
  initialAnswers?: UserAnswer[];
}

export function useQuiz(quiz: Quiz | null, level: QuizLevel, options?: UseQuizOptions) {
  const questions = useMemo(
    () => (quiz ? selectQuestions(quiz.questions, level) : []),
    [quiz, level]
  );
  const displayOrders = useMemo(
    () => questions.map((q) => shuffledIndices(q.answers.length)),
    [questions]
  );
  const [currentIndex, setCurrentIndex] = useState(options?.initialCurrentIndex ?? 0);
  const [answers, setAnswers] = useState<UserAnswer[]>(() => options?.initialAnswers ?? []);
  const isComplete = quiz !== null && questions.length > 0 && answers.length === questions.length;

  const scores = useMemo(() => {
    if (!quiz || answers.length === 0) return {};
    return calculateScores(questions, answers, quiz);
  }, [quiz, questions, answers]);

  const resultKey = useMemo(
    () => (Object.keys(scores).length > 0 ? getWinningResultKey(scores) : null),
    [scores]
  );

  const currentQuestion = questions[currentIndex] ?? null;
  const currentDisplayOrder = displayOrders[currentIndex] ?? null;

  const answersRef = useRef(answers);
  answersRef.current = answers;

  const selectAnswer = useCallback(
    (answerIndex: number) => {
      if (!currentQuestion) return;
      if (answersRef.current.some((a) => a.questionId === currentQuestion.id)) return;
      setAnswers((prev) => {
        const rest = prev.filter((a) => a.questionId !== currentQuestion.id);
        return [...rest, { questionId: currentQuestion.id, answerIndex }];
      });
      if (currentIndex < questions.length - 1) {
        setTimeout(() => {
          setCurrentIndex((i) => i + 1);
        }, 450);
      }
    },
    [currentQuestion, currentIndex, questions.length]
  );

  const reset = useCallback(() => {
    setCurrentIndex(0);
    setAnswers([]);
  }, []);

  const recoverToLastQuestion = useCallback(() => {
    setCurrentIndex(Math.max(0, questions.length - 1));
  }, [questions.length]);

  const selectedAnswerIndex =
    currentQuestion != null
      ? answers.find((a) => a.questionId === currentQuestion.id)?.answerIndex ?? null
      : null;

  return {
    questions,
    currentIndex,
    currentQuestion,
    currentDisplayOrder,
    answers,
    selectedAnswerIndex,
    isComplete,
    resultKey,
    scores,
    selectAnswer,
    reset,
    recoverToLastQuestion,
  };
}
