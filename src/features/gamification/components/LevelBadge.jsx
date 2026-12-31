import { motion } from 'framer-motion';

/**
 * Composant d'affichage du niveau avec barre de progression
 */
export const LevelBadge = ({ 
  level, 
  title, 
  xp, 
  xpToNext, 
  progress, 
  streak,
  color 
}) => {
  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="glass-card rounded-2xl p-5 relative overflow-hidden"
    >
      {/* Background decoration */}
      <div 
        className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${color} opacity-10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl`}
      />
      
      <div className="relative flex items-center gap-5">
        {/* Badge niveau */}
        <motion.div 
          className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center shadow-lg shrink-0`}
          whileHover={{ scale: 1.05, rotate: 5 }}
          whileTap={{ scale: 0.95 }}
        >
          <span className="text-3xl font-bold text-white">{level}</span>
        </motion.div>
        
        <div className="flex-1 min-w-0">
          {/* Titre et niveau */}
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-bold text-lg truncate">{title}</h3>
            <span className="text-xs text-[var(--color-text-muted)] bg-white/10 px-2 py-0.5 rounded-full">
              Niv. {level}
            </span>
          </div>
          
          {/* XP info */}
          <p className="text-sm text-[var(--color-text-muted)] mb-3">
            {xp.toLocaleString()} XP 
            {xpToNext > 0 && (
              <span> • {xpToNext.toLocaleString()} XP pour le prochain niveau</span>
            )}
          </p>
          
          {/* Barre de progression */}
          <div className="relative">
            <div className="h-3 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className={`h-full rounded-full bg-gradient-to-r ${color}`}
              />
            </div>
            <span className="absolute right-0 -top-5 text-xs text-[var(--color-text-muted)]">
              {progress}%
            </span>
          </div>
        </div>
        
        {/* Streak */}
        {streak > 0 && (
          <motion.div 
            className="text-center shrink-0"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: "spring" }}
          >
            <div className="relative">
              <span className="text-4xl">🔥</span>
              <motion.div
                animate={{ 
                  scale: [1, 1.2, 1],
                  rotate: [0, -10, 10, 0]
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity,
                  repeatDelay: 3
                }}
                className="absolute inset-0"
              >
                <span className="text-4xl opacity-50">🔥</span>
              </motion.div>
            </div>
            <p className="text-lg font-bold text-orange-400 mt-1">{streak}</p>
            <p className="text-xs text-[var(--color-text-muted)]">jours</p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};
