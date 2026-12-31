import { motion } from 'framer-motion';

/**
 * Spinner de chargement simple
 */
export const Spinner = ({ size = 'md', className = '', label = 'Chargement' }) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  return (
    <div className={`inline-flex items-center justify-center ${className}`} role="status" aria-label={label}>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className={`
          ${sizes[size]}
          border-2 border-[var(--color-primary)]/30
          border-t-[var(--color-primary)]
          rounded-full
        `}
      />
      <span className="sr-only">{label}</span>
    </div>
  );
};

/**
 * Écran de chargement complet
 */
export const LoadingScreen = ({ message = 'Chargement...' }) => (
  <div className="fixed inset-0 bg-[var(--color-background)] flex flex-col items-center justify-center z-50" role="status">
    <Spinner size="xl" label={message} />
    <p className="mt-4 text-[var(--color-text-muted)]" aria-hidden="true">{message}</p>
  </div>
);

/**
 * Skeleton loader
 */
export const Skeleton = ({ width = '100%', height = '20px', circle = false, className = '' }) => (
  <div
    className={`
      animate-pulse
      bg-[var(--color-surface)]
      ${circle ? 'rounded-full' : 'rounded-lg'}
      ${className}
    `}
    style={{ width, height }}
  />
);

/**
 * Skeleton pour une carte
 */
export const CardSkeleton = () => (
  <div className="glass-card rounded-2xl p-6 space-y-4">
    <div className="flex items-center gap-4">
      <Skeleton width="48px" height="48px" circle />
      <div className="flex-1 space-y-2">
        <Skeleton width="60%" height="16px" />
        <Skeleton width="40%" height="12px" />
      </div>
    </div>
    <Skeleton width="100%" height="60px" />
  </div>
);

/**
 * Skeleton pour une liste
 */
export const ListSkeleton = ({ count = 3 }) => (
  <div className="space-y-4">
    {Array.from({ length: count }).map((_, i) => (
      <CardSkeleton key={i} />
    ))}
  </div>
);
