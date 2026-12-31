import { forwardRef } from 'react';

/**
 * Composant Card réutilisable - sans animations framer-motion problématiques
 */
export const Card = forwardRef(({
  children,
  className = '',
  glass = false,
  hover = false,
  clickable = false,
  onClick,
  ...props
}, ref) => {
  const isInteractive = hover || clickable || !!onClick;

  return (
    <div
      ref={ref}
      onClick={onClick}
      role={isInteractive ? 'button' : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      onKeyDown={isInteractive ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.(e);
        }
      } : undefined}
      className={`
        rounded-2xl p-6
        ${glass ? 'glass-card' : 'bg-[var(--color-surface)]'}
        ${hover ? 'transition-all duration-200 cursor-pointer hover:-translate-y-1 hover:shadow-xl' : ''}
        ${isInteractive && !hover ? 'cursor-pointer transition-colors duration-200' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
});

Card.displayName = 'Card';

/**
 * Header du Card
 */
Card.Header = function CardHeader({ children, className = '', action }) {
  return (
    <div className={`flex items-center justify-between mb-4 ${className}`}>
      <div className="flex-1">{children}</div>
      {action && <div className="ml-4">{action}</div>}
    </div>
  );
};

/**
 * Body du Card
 */
Card.Body = function CardBody({ children, className = '' }) {
  return <div className={className}>{children}</div>;
};

/**
 * Footer du Card
 */
Card.Footer = function CardFooter({ children, className = '' }) {
  return (
    <div className={`mt-4 pt-4 border-t border-base-content/10 ${className}`}>
      {children}
    </div>
  );
};
