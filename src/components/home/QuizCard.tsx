import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card } from '../ui/Card';
import { Icon } from '../ui/Icon';
import type { Quiz } from '../../data/types';

interface QuizCardProps {
  quiz: Quiz;
}

export function QuizCard({ quiz }: QuizCardProps) {
  return (
    <Link to={`/quiz/${quiz.id}`} className="block h-full">
      <motion.div
        className="h-full"
        whileHover={{ y: -4 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        <Card className="h-full flex flex-col items-start hover:border-gold/50 transition-colors">
          <Icon size="lg" className="mb-3 shrink-0">
            {quiz.icon}
          </Icon>
          <h3 className="font-heading text-xl text-parchment shrink-0">{quiz.title}</h3>
          <p className="mt-2 text-parchment-dim text-sm min-h-[2.5rem] flex-1">
            {quiz.description}
          </p>
          <span className="inline-block mt-4 text-gold-light text-sm font-medium shrink-0">
            Take Quiz →
          </span>
        </Card>
      </motion.div>
    </Link>
  );
}
