import { useMemo } from 'react';

const PARTICLE_COUNT = 50;

const SIZE_CLASSES = ['w-1 h-1', 'w-1.5 h-1.5', 'w-2 h-2'] as const;
const COLOR_CLASSES = ['bg-gold/35', 'bg-gold-light/40'] as const;

export function ParticleBackground() {
  const particles = useMemo(
    () =>
      Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        delay: Math.random() * 4,
        duration: 2 + Math.random() * 2.5,
        sizeClass: SIZE_CLASSES[i % 3],
        colorClass: COLOR_CLASSES[i % 2],
      })),
    []
  );

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10" aria-hidden>
      {particles.map((p) => (
        <div
          key={p.id}
          className={`absolute rounded-full animate-twinkle ${p.sizeClass} ${p.colorClass}`}
          style={{
            left: p.left,
            top: p.top,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
