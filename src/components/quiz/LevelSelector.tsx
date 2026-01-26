import { motion } from 'framer-motion';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import type { QuizLevel } from '../../data/types';

interface LevelSelectorProps {
  quizTitle: string;
  totalQuestions: number;
  onSelect: (level: QuizLevel) => void;
}

function getLevels(totalQuestions: number): { level: QuizLevel; label: string; description: string }[] {
  const shortCount = Math.max(1, Math.ceil(totalQuestions / 2));
  return [
    {
      level: 'short',
      label: 'Quick Quiz',
      description: `${shortCount} questions — a quicker path to your result.`,
    },
    {
      level: 'full',
      label: 'Full Quiz',
      description: `All ${totalQuestions} questions — the most accurate result.`,
    },
  ];
}

export function LevelSelector({ quizTitle, totalQuestions, onSelect }: LevelSelectorProps) {
  const levels = getLevels(totalQuestions);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-lg mx-auto space-y-6"
    >
      <h2 className="font-heading text-2xl md:text-3xl text-center text-parchment">
        Choose your path
      </h2>
      <p className="text-parchment-dim text-center">Select how long you want your {quizTitle} to be.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {levels.map(({ level, label, description }) => (
          <Card key={level} className="cursor-pointer group border-gold-muted/30 hover:border-gold/50 transition-colors" onClick={() => onSelect(level)}>
            <h3 className="font-heading text-lg text-parchment group-hover:text-gold-light">
              {label}
            </h3>
            <p className="mt-2 text-sm text-parchment-dim">{description}</p>
            <Button
              variant="secondary"
              className="mt-4 w-full"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(level);
              }}
            >
              Start
            </Button>
          </Card>
        ))}
      </div>
    </motion.div>
  );
}
