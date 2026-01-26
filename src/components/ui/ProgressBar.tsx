import { motion } from 'framer-motion';

interface ProgressBarProps {
  current: number;
  total: number;
  className?: string;
  accentColor?: string;
}

export function ProgressBar({
  current,
  total,
  className = '',
  accentColor = '#740001',
}: ProgressBarProps) {
  const value = total > 0 ? Math.min(current / total, 1) : 0;
  return (
    <div
      className={`h-2 rounded-full bg-castle-mid overflow-hidden ${className}`}
      role="progressbar"
      aria-valuenow={current}
      aria-valuemin={0}
      aria-valuemax={total}
    >
      <motion.div
        className="h-full rounded-full transition-all"
        initial={{ width: 0 }}
        animate={{ width: `${value * 100}%` }}
        transition={{ duration: 0.35 }}
        style={{ backgroundColor: accentColor }}
      />
    </div>
  );
}
