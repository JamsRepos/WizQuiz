interface IconProps {
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = { sm: 'text-2xl', md: 'text-4xl', lg: 'text-6xl' };

export function Icon({ children, size = 'md', className = '' }: IconProps) {
  return (
    <span className={`inline-flex items-center justify-center ${sizeClasses[size]} ${className}`}>
      {children}
    </span>
  );
}
