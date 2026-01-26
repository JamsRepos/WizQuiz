export type QuizLevel = 'short' | 'full';

export interface Answer {
  text: string;
  points: Record<string, number>;
}

export interface Question {
  id: string;
  text: string;
  answers: Answer[];
}

export interface QuizResult {
  name: string;
  description: string;
  color: string;
  image?: string;
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  icon: string;
  questions: Question[];
  results: Record<string, QuizResult>;
  showScoreBreakdown?: boolean;
}

export interface UserAnswer {
  questionId: string;
  answerIndex: number;
}

export interface QuizState {
  quiz: Quiz;
  level: QuizLevel;
  questions: Question[];
  currentIndex: number;
  answers: UserAnswer[];
  isComplete: boolean;
  resultKey: string | null;
}
