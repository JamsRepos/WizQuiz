import { Link, useLocation } from 'react-router-dom';

export function Header() {
  const location = useLocation();
  const isHome = location.pathname === '/' || location.pathname === '/WizQuiz' || location.pathname === '/WizQuiz/';

  if (isHome) return null;

  return (
    <header className="sticky top-0 z-20 border-b border-gold-muted/30 bg-castle backdrop-blur-sm">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link
          to="/"
          className="font-heading text-xl md:text-2xl text-parchment hover:text-gold-light transition-colors"
        >
          WizQuiz
        </Link>
        {!isHome && (
          <Link
            to="/"
            className="text-sm text-parchment-dim hover:text-gold-light transition-colors"
          >
            ← Back to quizzes
          </Link>
        )}
      </div>
    </header>
  );
}
