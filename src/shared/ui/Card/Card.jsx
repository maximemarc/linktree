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
  return (
    <div
      ref={ref}
      onClick={onClick}
      className={`
        rounded-2xl p-6
        ${glass ? 'glass-card' : 'bg-[var(--color-surface)]'}
        ${hover ? 'transition-all duration-300 cursor-pointer hover:-translate-y-1 hover:shadow-xl' : ''}
        ${clickable ? 'cursor-pointer' : ''}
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
    <div className={`mt-4 pt-4 border-t border-white/10 ${className}`}>
      {children}
    </div>
  );
};
