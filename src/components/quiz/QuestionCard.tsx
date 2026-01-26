import { Card } from '../ui/Card';
import { AnswerButton } from './AnswerButton';
import { QuizProgress } from './QuizProgress';
import type { Question } from '../../data/types';

interface QuestionCardProps {
  question: Question;
  currentIndex: number;
  total: number;
  onSelectAnswer: (answerIndex: number) => void;
  accentColor?: string;
  selectedAnswerIndex?: number | null;
  displayOrder?: number[] | null;
}

export function QuestionCard({
  question,
  currentIndex,
  total,
  onSelectAnswer,
  accentColor,
  selectedAnswerIndex = null,
  displayOrder = null,
}: QuestionCardProps) {
  const order = displayOrder && displayOrder.length === question.answers.length
    ? displayOrder
    : question.answers.map((_, i) => i);
  return (
    <Card className="space-y-6">
      <QuizProgress current={currentIndex} total={total} accentColor={accentColor || '#c9a227'} />
      <h3 className="font-heading text-xl md:text-2xl text-parchment">{question.text}</h3>
      <ul className="space-y-3" role="listbox">
        {order.map((originalIndex) => (
          <li key={originalIndex} role="option">
            <AnswerButton
              text={question.answers[originalIndex].text}
              index={originalIndex}
              onSelect={() => onSelectAnswer(originalIndex)}
              selected={selectedAnswerIndex === originalIndex}
            />
          </li>
        ))}
      </ul>
    </Card>
  );
}
