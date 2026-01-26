import { ParticleBackground } from '../immersive/ParticleBackground';

interface PageContainerProps {
  children: React.ReactNode;
  className?: string;
}

export function PageContainer({ children, className = '' }: PageContainerProps) {
  return (
    <div className={`min-h-screen flex flex-col relative z-0 ${className}`}>
      <ParticleBackground />
      <div
        className="fixed inset-0 z-0 pointer-events-none backdrop-blur-sm bg-castle/40"
        aria-hidden
      />
      <div className="relative z-10 flex flex-col flex-1 min-h-screen">
        {children}
      </div>
    </div>
  );
}
