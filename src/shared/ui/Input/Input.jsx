import { forwardRef, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Composant Input réutilisable
 */
export const Input = forwardRef(({
  label,
  error,
  helper,
  leftIcon,
  rightIcon,
  fullWidth = false,
  className = '',
  containerClassName = '',
  id: externalId,
  ...props
}, ref) => {
  const generatedId = useId();
  const inputId = externalId || generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  return (
    <div className={`${fullWidth ? 'w-full' : ''} ${containerClassName}`}>
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-[var(--color-text)] mb-2">
          {label}
        </label>
      )}
      
      <div className="relative">
        {leftIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]">
            {leftIcon}
          </div>
        )}
        
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : helper ? helperId : undefined}
          className={`
            w-full px-4 py-3 rounded-xl
            bg-white/5 hover:bg-white/[0.07]
            border-2 border-white/10
            text-[var(--color-text)]
            placeholder:text-[var(--color-text-muted)]/40
            focus:outline-none focus:border-[var(--color-primary)] focus:bg-white/[0.05]
            focus:shadow-lg focus:shadow-[var(--color-primary)]/10
            transition-all duration-200 ease-out
            ${leftIcon ? 'pl-11' : ''}
            ${rightIcon ? 'pr-11' : ''}
            ${error ? 'border-red-500 focus:border-red-500 hover:border-red-400' : ''}
            ${className}
          `}
          {...props}
        />
        
        {rightIcon && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]">
            {rightIcon}
          </div>
        )}
      </div>
      
      <AnimatePresence>
        {error && (
          <motion.p
            id={errorId}
            role="alert"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-1 text-sm text-red-400"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      {helper && !error && (
        <p id={helperId} className="mt-1 text-sm text-[var(--color-text-muted)]">
          {helper}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

/**
 * Composant Textarea
 */
export const Textarea = forwardRef(({
  label,
  error,
  helper,
  fullWidth = false,
  className = '',
  containerClassName = '',
  rows = 4,
  id: externalId,
  ...props
}, ref) => {
  const generatedId = useId();
  const textareaId = externalId || generatedId;
  const errorId = `${textareaId}-error`;
  const helperId = `${textareaId}-helper`;

  return (
    <div className={`${fullWidth ? 'w-full' : ''} ${containerClassName}`}>
      {label && (
        <label htmlFor={textareaId} className="block text-sm font-medium text-[var(--color-text)] mb-2">
          {label}
        </label>
      )}

      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? errorId : helper ? helperId : undefined}
        className={`
          w-full px-4 py-3 rounded-xl resize-none
          bg-white/5 hover:bg-white/[0.07]
          border-2 border-white/10
          text-[var(--color-text)]
          placeholder:text-[var(--color-text-muted)]/40
          focus:outline-none focus:border-[var(--color-primary)] focus:bg-white/[0.05]
          focus:shadow-lg focus:shadow-[var(--color-primary)]/10
          transition-all duration-200 ease-out
          ${error ? 'border-red-500 focus:border-red-500 hover:border-red-400' : ''}
          ${className}
        `}
        {...props}
      />

      <AnimatePresence>
        {error && (
          <motion.p
            id={errorId}
            role="alert"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-1 text-sm text-red-400"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      {helper && !error && (
        <p id={helperId} className="mt-1 text-sm text-[var(--color-text-muted)]">
          {helper}
        </p>
      )}
    </div>
  );
});

Textarea.displayName = 'Textarea';

/**
 * Composant Select
 */
export const Select = forwardRef(({
  label,
  error,
  helper,
  options,
  fullWidth = false,
  className = '',
  containerClassName = '',
  id: externalId,
  ...props
}, ref) => {
  const generatedId = useId();
  const selectId = externalId || generatedId;
  const errorId = `${selectId}-error`;
  const helperId = `${selectId}-helper`;

  return (
    <div className={`${fullWidth ? 'w-full' : ''} ${containerClassName}`}>
      {label && (
        <label htmlFor={selectId} className="block text-sm font-medium text-[var(--color-text)] mb-2">
          {label}
        </label>
      )}

      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : helper ? helperId : undefined}
          className={`
            w-full px-4 py-3 rounded-xl
            bg-white/5 hover:bg-white/[0.07]
            border-2 border-white/10
            text-[var(--color-text)]
            focus:outline-none focus:border-[var(--color-primary)] focus:bg-white/[0.05]
            focus:shadow-lg focus:shadow-[var(--color-primary)]/10
            transition-all duration-200 ease-out
            appearance-none cursor-pointer
            ${error ? 'border-red-500 focus:border-red-500 hover:border-red-400' : ''}
            ${className}
          `}
          {...props}
        >
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-base-100 text-base-content">
            {option.label}
          </option>
        ))}
      </select>
      {/* Flèche du select */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--color-text-muted)]">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
      </div>
      
      <AnimatePresence>
        {error && (
          <motion.p
            id={errorId}
            role="alert"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-1 text-sm text-red-400"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      {helper && !error && (
        <p id={helperId} className="mt-1 text-sm text-[var(--color-text-muted)]">
          {helper}
        </p>
      )}
    </div>
  );
});

Select.displayName = 'Select';
