import { motion } from 'framer-motion';
import { APP_CONFIG } from '../../../core/config/app.config';

/**
 * Carte de lien individuelle
 */
export const LinkCard = ({ link, layout = 'list', onClick, showStats = false }) => {
  const { title, url: rawUrl, icon, color, type, isPinned, clicks, isActive } = link;

  // Normalise l'URL : ajoute https:// si pas de protocole
  const url = rawUrl && !/^https?:\/\//i.test(rawUrl) ? `https://${rawUrl}` : rawUrl;

  const isMinimal = layout === 'minimal';
  const isCard = layout === 'cards';
  const isGrid = layout === 'grid';

  // Récupère la couleur du type si pas de couleur personnalisée
  const linkColor = color || APP_CONFIG.linkTypes[type]?.color || '#6B7280';

  if (isActive === false) return null;

  const handleClick = (e) => {
    // Ne PAS appeler e.preventDefault() — laisser le <a> naviguer naturellement
    // pour que les Universal Links (iOS) et App Links (Android) fonctionnent
    // dans les navigateurs in-app (Instagram, TikTok, Facebook…).
    // Les analytics (localStorage) sont synchrones et s'exécutent avant la navigation.
    onClick?.(link);
  };

  // Style minimal (texte seul)
  if (isMinimal) {
    return (
      <motion.a
        href={url}
        target="_blank"
        onClick={handleClick}
        rel="noopener noreferrer"
        aria-label={`${title} - ouvrir le lien`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        whileHover={{ x: 4 }}
        className="block py-3 border-b border-white/10 last:border-0 group cursor-pointer min-h-[44px] flex items-center"
        style={{ color: 'var(--color-text)' }}
      >
        <div className="flex items-center gap-3">
          <span className="text-xl" aria-hidden="true">{icon}</span>
          <span className="font-medium group-hover:text-[var(--color-primary)] transition-colors">
            {title}
          </span>
          {isPinned && <span className="ml-auto text-xs" aria-label="Lien épinglé">📌</span>}
        </div>
      </motion.a>
    );
  }

  // Style carte
  if (isCard) {
    return (
      <motion.a
        href={url}
        target="_blank"
        onClick={handleClick}
        rel="noopener noreferrer"
        aria-label={`${title} - ouvrir le lien`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -4, boxShadow: `0 20px 40px ${linkColor}20` }}
        whileTap={{ scale: 0.98 }}
        className="block p-6 glass-card rounded-2xl cursor-pointer group"
      >
        <div className="flex items-start gap-4">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
            style={{ backgroundColor: `${linkColor}20` }}
          >
            {icon}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold truncate" style={{ color: 'var(--color-text)' }}>
              {title}
            </h3>
            <p className="text-sm truncate" style={{ color: 'var(--color-text-muted)' }}>
              {url.replace(/^https?:\/\//, '')}
            </p>
            {showStats && clicks > 0 && (
              <p className="text-xs mt-2" style={{ color: 'var(--color-text-muted)' }}>
                {clicks.toLocaleString()} clicks
              </p>
            )}
          </div>
          {isPinned && (
            <span className="text-xs bg-white/10 px-2 py-1 rounded-full">📌</span>
          )}
        </div>
      </motion.a>
    );
  }

  // Style grille (similaire à carte mais plus compact)
  if (isGrid) {
    return (
      <motion.a
        href={url}
        target="_blank"
        onClick={handleClick}
        rel="noopener noreferrer"
        aria-label={`${title} - ouvrir le lien`}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="block p-4 glass-card rounded-xl cursor-pointer text-center group"
      >
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl mx-auto mb-2"
          style={{ backgroundColor: `${linkColor}20` }}
        >
          {icon}
        </div>
        <h3 className="font-medium text-sm truncate" style={{ color: 'var(--color-text)' }}>
          {title}
        </h3>
        {isPinned && (
          <span className="text-xs mt-1 inline-block">📌</span>
        )}
      </motion.a>
    );
  }

  // Style liste (défaut)
  return (
    <motion.a
      href={url}
      target="_blank"
      onClick={handleClick}
      rel="noopener noreferrer"
      aria-label={`${title} - ouvrir le lien`}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      whileHover={{
        y: -3,
        boxShadow: `0 20px 40px ${linkColor}30`
      }}
      whileTap={{ scale: 0.98 }}
      className="block relative overflow-hidden rounded-2xl cursor-pointer group"
      style={{
        backgroundColor: linkColor,
        minHeight: '3.5rem'
      }}
    >
      {/* Effet de brillance au survol */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-500" />

      <div className="relative flex items-center justify-center gap-3 min-h-[56px] px-6">
        <span className="text-2xl" aria-hidden="true">{icon}</span>
        <span className="font-semibold text-white">{title}</span>
        {isPinned && (
          <span className="absolute right-4 text-xs bg-white/20 px-2 py-1 rounded-full" aria-label="Lien épinglé">
            📌
          </span>
        )}
      </div>
    </motion.a>
  );
};
