import { motion } from 'framer-motion';
import { vibrateClick } from '../../utils/haptics';

interface AnswerButtonProps {
  text: string;
  onSelect: () => void;
  index: number;
  selected?: boolean;
}

export function AnswerButton({ text, onSelect, index, selected = false }: AnswerButtonProps) {
  const handleClick = () => {
    if (selected) return;
    vibrateClick();
    onSelect();
  };

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={selected ? undefined : { scale: 1.02 }}
      whileTap={selected ? undefined : { scale: 0.98 }}
      onClick={handleClick}
      disabled={selected}
      aria-pressed={selected}
      className={`
        w-full min-h-[44px] text-left px-5 py-4 rounded-lg font-body transition-all duration-200
        focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-castle
        ${selected
          ? 'bg-gold/20 border-2 border-gold text-parchment ring-1 ring-gold/50 cursor-default'
          : 'bg-castle-mid/80 hover:bg-castle-mid border border-gold-muted/50 text-parchment hover:border-gold-muted focus:ring-gold disabled:opacity-100'
        }
      `}
    >
      {text}
      {selected && <span className="ml-2 text-gold" aria-hidden>✓</span>}
    </motion.button>
  );
}
