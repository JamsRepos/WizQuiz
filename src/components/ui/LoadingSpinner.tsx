import { motion } from 'framer-motion';

export function LoadingSpinner({ className = '' }: { className?: string }) {
  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      className={`size-10 rounded-full border-2 border-gold border-t-transparent ${className}`}
    />
  );
}
