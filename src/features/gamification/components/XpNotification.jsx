import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Notification de gain d'XP
 * Affiche une popup animée quand l'utilisateur gagne de l'XP
 */
export const XpNotification = ({ show, amount, reason, onComplete }) => {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(onComplete, 3000);
      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.8 }}
          transition={{ type: "spring", damping: 15 }}
          className="fixed bottom-4 right-4 z-50"
        >
          <div className="glass-card px-6 py-4 rounded-2xl border border-[var(--color-primary)]/30 shadow-lg shadow-[var(--color-primary)]/20">
            <div className="flex items-center gap-3">
              {/* XP Icon animé */}
              <motion.div
                animate={{ 
                  rotate: [0, -10, 10, -10, 10, 0],
                  scale: [1, 1.2, 1]
                }}
                transition={{ duration: 0.5 }}
                className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)] flex items-center justify-center text-xl"
              >
                ✨
              </motion.div>
              
              <div>
                <motion.p 
                  className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)]"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  +{amount} XP
                </motion.p>
                {reason && (
                  <p className="text-sm text-[var(--color-text-muted)]">{reason}</p>
                )}
              </div>
            </div>
            
            {/* Particules */}
            <motion.div
              className="absolute inset-0 pointer-events-none"
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={{ delay: 2, duration: 1 }}
            >
              {[...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 rounded-full bg-[var(--color-primary)]"
                  initial={{ 
                    x: 50, 
                    y: 20,
                    opacity: 1,
                    scale: 1
                  }}
                  animate={{ 
                    x: 50 + (Math.random() - 0.5) * 100,
                    y: 20 + (Math.random() - 0.5) * 100,
                    opacity: 0,
                    scale: 0
                  }}
                  transition={{ 
                    duration: 1,
                    delay: i * 0.1
                  }}
                />
              ))}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
