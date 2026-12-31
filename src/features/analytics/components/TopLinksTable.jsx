import { motion } from 'framer-motion';

/**
 * Tableau des liens les plus cliqués
 */
export const TopLinksTable = ({ links }) => {
  if (links.length === 0) {
    return (
      <div className="text-center py-8 text-[var(--color-text-muted)]">
        <p>Pas encore de clicks enregistrés</p>
      </div>
    );
  }

  const maxClicks = Math.max(...links.map(l => l.clicks));

  return (
    <div className="space-y-3">
      {links.map((link, index) => (
        <motion.div
          key={link.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.1 }}
          className="relative"
        >
          <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
            {/* Rank */}
            <div className={`
              w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm
              ${index === 0 ? 'bg-yellow-500/20 text-yellow-400' : ''}
              ${index === 1 ? 'bg-gray-400/20 text-gray-300' : ''}
              ${index === 2 ? 'bg-orange-600/20 text-orange-400' : ''}
              ${index > 2 ? 'bg-white/10 text-[var(--color-text-muted)]' : ''}
            `}>
              #{index + 1}
            </div>

            {/* Icon */}
            <span className="text-xl">{link.icon}</span>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{link.title}</p>
              <p className="text-xs text-[var(--color-text-muted)] truncate">
                {link.url.replace(/^https?:\/\//, '')}
              </p>
            </div>

            {/* Clicks */}
            <div className="text-right">
              <p className="font-bold text-lg">{link.clicks}</p>
              <p className="text-xs text-[var(--color-text-muted)]">clicks</p>
            </div>
          </div>

          {/* Progress bar */}
          <div className="absolute bottom-0 left-3 right-3 h-1 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(link.clicks / maxClicks) * 100}%` }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="h-full rounded-full"
              style={{ backgroundColor: 'var(--color-primary)' }}
            />
          </div>
        </motion.div>
      ))}
    </div>
  );
};
