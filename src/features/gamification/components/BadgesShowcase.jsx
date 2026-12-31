import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../../../shared/ui/Card/Card';
import { ALL_BADGES } from '../../../core/hooks/useGamification';

const RARITY_STYLES = {
  common: {
    gradient: 'from-gray-400 to-gray-600',
    border: 'border-gray-500/30',
    glow: 'shadow-gray-500/20',
    bgGlow: 'bg-gray-500/20',
  },
  silver: {
    gradient: 'from-slate-300 to-slate-500',
    border: 'border-slate-400/30',
    glow: 'shadow-slate-400/30',
    bgGlow: 'bg-slate-400/20',
  },
  gold: {
    gradient: 'from-yellow-400 to-amber-600',
    border: 'border-yellow-500/40',
    glow: 'shadow-yellow-500/30',
    bgGlow: 'bg-yellow-500/20',
  },
  epic: {
    gradient: 'from-purple-400 to-purple-600',
    border: 'border-purple-500/40',
    glow: 'shadow-purple-500/30',
    bgGlow: 'bg-purple-500/20',
  },
  legendary: {
    gradient: 'from-pink-400 via-purple-500 to-indigo-600',
    border: 'border-pink-500/50',
    glow: 'shadow-pink-500/40',
    bgGlow: 'bg-gradient-to-r from-pink-500/20 via-purple-500/20 to-indigo-500/20',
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
 * Tooltip personnalisé pour les badges
 */
const BadgeTooltip = ({ badge, isUnlocked, rarityStyle }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 5, scale: 0.95 }}
      transition={{ duration: 0.15 }}
      className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 z-50 pointer-events-none"
    >
      <div className={`
        relative px-4 py-3 rounded-xl min-w-[200px] max-w-[280px]
        bg-[#1a1a2e]/95 backdrop-blur-xl
        border ${rarityStyle.border}
        shadow-xl ${rarityStyle.glow}
      `}>
        {/* Header avec icône et nom */}
        <div className="flex items-center gap-3 mb-2">
          <div className={`
            w-10 h-10 rounded-full flex items-center justify-center text-xl
            ${isUnlocked
              ? `bg-gradient-to-br ${rarityStyle.gradient} shadow-lg`
              : 'bg-gray-700/50'
            }
          `}>
            {badge.icon}
          </div>
          <div className="flex-1">
            <p className="font-bold text-sm text-white">{badge.name}</p>
            <div className="flex items-center gap-2">
              <span className={`
                text-[10px] font-medium px-1.5 py-0.5 rounded-full
                ${isUnlocked ? rarityStyle.bgGlow : 'bg-gray-700/50'}
                ${isUnlocked ? 'text-white' : 'text-gray-400'}
              `}>
                {RARITY_LABELS[badge.rarity]}
              </span>
              {isUnlocked && (
                <span className="text-[10px] text-green-400 font-medium">✓ Débloqué</span>
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-gray-300 mb-2 leading-relaxed">
          {badge.desc}
        </p>

        {/* XP Reward */}
        <div className={`
          flex items-center justify-between pt-2 border-t
          ${isUnlocked ? 'border-white/10' : 'border-gray-700'}
        `}>
          <span className="text-xs text-gray-400">Récompense</span>
          <span className={`
            text-sm font-bold
            ${isUnlocked ? 'text-[var(--color-primary)]' : 'text-gray-500'}
          `}>
            +{badge.xpReward} XP
          </span>
        </div>

        {/* Lock indicator for unearned badges */}
        {!isUnlocked && (
          <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-gray-800 border border-gray-600 flex items-center justify-center">
            <span className="text-xs">🔒</span>
          </div>
        )}

        {/* Arrow */}
        <div className={`
          absolute -bottom-2 left-1/2 -translate-x-1/2
          w-4 h-4 rotate-45
          bg-[#1a1a2e]/95
          border-r border-b ${rarityStyle.border}
        `} />
      </div>
    </motion.div>
  );
};

/**
 * Galerie de badges avec animations et tooltips améliorés
 */
export const BadgesShowcase = ({ unlockedBadges }) => {
  const [hoveredBadge, setHoveredBadge] = useState(null);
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
          const isHovered = hoveredBadge === badge.id;

          return (
            <motion.div
              key={badge.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.03 }}
              className="relative"
              onMouseEnter={() => setHoveredBadge(badge.id)}
              onMouseLeave={() => setHoveredBadge(null)}
            >
              <motion.div
                whileHover={isUnlocked ? { scale: 1.08, y: -4 } : { scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                className={`
                  relative p-3 rounded-xl text-center cursor-pointer
                  transition-all duration-300
                  ${isUnlocked
                    ? `bg-white/10 hover:bg-white/20 border ${rarityStyle.border} shadow-lg hover:shadow-xl ${rarityStyle.glow}`
                    : 'bg-white/5 opacity-50 grayscale hover:opacity-70 hover:grayscale-[50%]'
                  }
                `}
              >
                {/* Badge icon avec glow si débloqué */}
                <div className={`
                  w-12 h-12 mx-auto rounded-full flex items-center justify-center text-2xl mb-2
                  transition-all duration-300
                  ${isUnlocked
                    ? `bg-gradient-to-br ${rarityStyle.gradient} shadow-lg`
                    : 'bg-gray-700/50'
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
                  absolute top-1.5 right-1.5 w-2 h-2 rounded-full
                  ${isUnlocked
                    ? `bg-gradient-to-r ${rarityStyle.gradient} shadow-sm`
                    : 'bg-gray-600'
                  }
                `} />

                {/* Shine effect for unlocked legendary */}
                {isUnlocked && badge.rarity === 'legendary' && (
                  <div className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none">
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                      animate={{ x: ['-100%', '200%'] }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        repeatDelay: 3,
                        ease: 'easeInOut'
                      }}
                    />
                  </div>
                )}

                {/* Glow effect on hover for unlocked badges */}
                {isUnlocked && isHovered && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`
                      absolute inset-0 rounded-xl pointer-events-none
                      ${rarityStyle.bgGlow}
                    `}
                  />
                )}
              </motion.div>

              {/* Tooltip */}
              <AnimatePresence>
                {isHovered && (
                  <BadgeTooltip
                    badge={badge}
                    isUnlocked={isUnlocked}
                    rarityStyle={rarityStyle}
                  />
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* Stats rapides */}
      <div className="mt-6 pt-4 border-t border-white/10 grid grid-cols-3 gap-4 text-center">
        <div>
          <p className="text-2xl font-bold text-[var(--color-primary)]">
            {unlockedBadges.filter(id => ALL_BADGES.find(b => b.id === id)?.rarity === 'legendary').length}
          </p>
          <p className="text-xs text-[var(--color-text-muted)]">Légendaires</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-yellow-500">
            {unlockedBadges.filter(id => ALL_BADGES.find(b => b.id === id)?.rarity === 'gold').length}
          </p>
          <p className="text-xs text-[var(--color-text-muted)]">Or</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-slate-400">
            {unlockedBadges.filter(id => ALL_BADGES.find(b => b.id === id)?.rarity === 'silver').length}
          </p>
          <p className="text-xs text-[var(--color-text-muted)]">Argent</p>
        </div>
      </div>
    </Card>
  );
};
