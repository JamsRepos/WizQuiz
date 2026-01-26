import { ProgressBar } from '../ui/ProgressBar';

interface QuizProgressProps {
  current: number;
  total: number;
  accentColor?: string;
}

export function QuizProgress({ current, total, accentColor }: QuizProgressProps) {
  return (
    <div className="w-full">
      <div className="flex justify-between text-sm text-parchment-dim mb-1">
        <span>Question {current + 1} of {total}</span>
      </div>
      <ProgressBar current={current + 1} total={total} accentColor={accentColor} />
    </div>
  );
}
