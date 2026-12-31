import { motion } from 'framer-motion';
import { Card } from '../../../shared/ui/Card/Card';
import { ALL_BADGES } from '../../../core/hooks/useGamification';

const RARITY_STYLES = {
  common: {
    gradient: 'from-gray-400 to-gray-600',
    border: 'border-gray-500/30',
    glow: 'shadow-gray-500/20',
  },
  silver: {
    gradient: 'from-gray-300 to-gray-500',
    border: 'border-gray-400/30',
    glow: 'shadow-gray-400/20',
  },
  gold: {
    gradient: 'from-yellow-400 to-yellow-600',
    border: 'border-yellow-500/30',
    glow: 'shadow-yellow-500/20',
  },
  epic: {
    gradient: 'from-purple-400 to-purple-600',
    border: 'border-purple-500/30',
    glow: 'shadow-purple-500/20',
  },
  legendary: {
    gradient: 'from-pink-400 via-purple-500 to-indigo-600',
    border: 'border-pink-500/30',
    glow: 'shadow-pink-500/20',
  },
};

const RARITY_LABELS = {
  common: 'Commun',
  silver: 'Argent',
  gold: 'Or',
  epic: 'Épique',
  legendary: 'Légendaire',
};

/**
 * Galerie de badges avec animations
 */
export const BadgesShowcase = ({ unlockedBadges }) => {
  const unlockedCount = unlockedBadges.length;
  const totalCount = ALL_BADGES.length;
  const progress = Math.round((unlockedCount / totalCount) * 100);

  return (
    <Card glass>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold">🏅 Badges</h3>
          <p className="text-sm text-[var(--color-text-muted)]">
            {unlockedCount} / {totalCount} débloqués ({progress}%)
          </p>
        </div>
        <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center">
          <span className="text-xl">🎖️</span>
        </div>
      </div>
      
      {/* Barre de progression globale */}
      <div className="h-2 bg-white/10 rounded-full overflow-hidden mb-6">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5 }}
          className="h-full rounded-full bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)]"
        />
      </div>
      
      {/* Grille de badges */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {ALL_BADGES.map((badge, index) => {
          const isUnlocked = unlockedBadges.includes(badge.id);
          const rarityStyle = RARITY_STYLES[badge.rarity];
          
          return (
            <motion.div
              key={badge.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.03 }}
              whileHover={isUnlocked ? { scale: 1.05, y: -2 } : {}}
              className={`
                relative group p-3 rounded-xl text-center cursor-pointer
                transition-all duration-300
                ${isUnlocked 
                  ? `bg-white/10 hover:bg-white/15 border ${rarityStyle.border} shadow-lg ${rarityStyle.glow}` 
                  : 'bg-white/5 opacity-40 grayscale hover:opacity-60'
                }
              `}
              title={`${badge.name}\n${badge.desc}\n${isUnlocked ? '✅ Débloqué' : '🔒 Verrouillé'}\n💎 ${RARITY_LABELS[badge.rarity]}`}
            >
              {/* Badge icon avec glow si débloqué */}
              <div className={`
                w-12 h-12 mx-auto rounded-full flex items-center justify-center text-2xl mb-2
                transition-all duration-300
                ${isUnlocked 
                  ? `bg-gradient-to-br ${rarityStyle.gradient} shadow-lg` 
                  : 'bg-gray-700'
                }
              `}>
                {badge.icon}
              </div>
              
              <p className="text-xs font-medium truncate">{badge.name}</p>
              
              {/* XP reward */}
              {isUnlocked && (
                <p className="text-[10px] text-[var(--color-text-muted)] mt-0.5">
                  +{badge.xpReward} XP
                </p>
              )}
              
              {/* Rarity indicator */}
              <div className={`
                absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full
                bg-gradient-to-r ${rarityStyle.gradient}
              `} />
              
              {/* Shine effect for unlocked legendary */}
              {isUnlocked && badge.rarity === 'legendary' && (
                <motion.div
                  className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0.3, 0] }}
                  transition={{ 
                    duration: 2, 
                    repeat: Infinity, 
                    repeatDelay: 3 
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-shimmer" />
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>
    </Card>
  );
};
