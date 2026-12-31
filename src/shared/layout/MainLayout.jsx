import { motion } from 'framer-motion';

/**
 * Layout principal pour les pages administratives
 */
export const MainLayout = ({ children, title, subtitle }) => {
  return (
    <div className="min-h-screen" style={{ background: 'var(--color-background)' }}>
      <div className="max-w-6xl mx-auto p-6">
        {(title || subtitle) && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            {title && (
              <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>
                {title}
              </h1>
            )}
            {subtitle && (
              <p style={{ color: 'var(--color-text-muted)' }}>{subtitle}</p>
            )}
          </motion.div>
        )}
        
        {children}
      </div>
    </div>
  );
};
