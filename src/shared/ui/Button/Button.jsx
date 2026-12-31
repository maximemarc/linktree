import { forwardRef } from 'react';

// Variantes de style avec meilleurs effets visuels
const variants = {
  primary: 'bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] text-white shadow-lg shadow-[var(--color-primary)]/25 hover:shadow-[var(--color-primary)]/40 hover:brightness-110 active:brightness-95',
  secondary: 'bg-[var(--color-secondary)] text-[var(--color-background)] shadow-md hover:shadow-lg hover:brightness-110 active:brightness-95',
  accent: 'bg-[var(--color-accent)] text-[var(--color-background)] shadow-md hover:shadow-lg hover:brightness-110 active:brightness-95',
  ghost: 'bg-white/5 hover:bg-white/10 text-[var(--color-text)] border border-transparent hover:border-white/10',
  outline: 'border-2 border-[var(--color-primary)] bg-transparent text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white hover:shadow-lg hover:shadow-[var(--color-primary)]/25',
  glass: 'glass-card text-[var(--color-text)] hover:bg-white/10 border border-white/10 hover:border-white/20',
  danger: 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg shadow-red-500/25 hover:shadow-red-500/40 hover:brightness-110 active:brightness-95',
  white: 'bg-white text-[var(--color-background)] shadow-lg hover:shadow-xl hover:bg-gray-50 active:bg-gray-100'
};

// Tailles avec hauteurs minimum 44px pour touch targets accessibles
const sizes = {
  sm: 'px-4 py-2.5 text-sm min-h-[44px]',
  md: 'px-5 py-2.5 text-base min-h-[44px]',
  lg: 'px-6 py-3 text-lg min-h-[52px]',
  xl: 'px-8 py-4 text-xl font-bold min-h-[56px]'
};

// Icône de chargement
const LoadingSpinner = () => (
  <svg 
    className="animate-spin h-5 w-5" 
    xmlns="http://www.w3.org/2000/svg" 
    fill="none" 
    viewBox="0 0 24 24"
  >
    <circle 
      className="opacity-25" 
      cx="12" 
      cy="12" 
      r="10" 
      stroke="currentColor" 
      strokeWidth="4"
    />
    <path 
      className="opacity-75" 
      fill="currentColor" 
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    />
  </svg>
);

/**
 * Composant Button réutilisable - sans animations framer-motion pour éviter les problèmes de double-clic
 */
export const Button = forwardRef(({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  isLoading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  disabled,
  ...props
}, ref) => {
  const baseClasses = `
    inline-flex items-center justify-center gap-2.5
    rounded-xl font-semibold transition-all duration-200 ease-out
    cursor-pointer
    focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]
    disabled:opacity-50 disabled:cursor-not-allowed
    active:scale-[0.98]
    ${variants[variant]}
    ${sizes[size]}
    ${fullWidth ? 'w-full' : ''}
    ${className}
  `;

  const content = (
    <>
      {isLoading && <LoadingSpinner />}
      {!isLoading && leftIcon}
      {children}
      {!isLoading && rightIcon}
    </>
  );

  // Si c'est un lien
  if (props.href) {
    return (
      <a 
        ref={ref}
        className={baseClasses}
        {...props}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      ref={ref}
      className={baseClasses}
      disabled={isLoading || disabled}
      {...props}
    >
      {content}
    </button>
  );
});

Button.displayName = 'Button';
