import { motion } from 'framer-motion';

/**
 * En-tête de profil affiché sur la page publique
 */
export const ProfileHeader = ({ profile }) => {
  const { displayName, username, bio, avatar, layout } = profile;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="text-center mb-8"
    >
      {/* Avatar */}
      <div className="mb-4">
        {avatar ? (
          <motion.img
            src={avatar}
            alt={displayName}
            className="w-24 h-24 rounded-full mx-auto object-cover border-4 border-white/20"
            whileHover={{ scale: 1.05 }}
          />
        ) : (
          <motion.div
            className="w-24 h-24 rounded-full mx-auto flex items-center justify-center text-3xl font-bold"
            style={{
              background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
              color: 'white'
            }}
            whileHover={{ scale: 1.05 }}
          >
            {displayName?.[0]?.toUpperCase() || '?'}
          </motion.div>
        )}
      </div>

      {/* Nom d'affichage */}
      <motion.h1
        className="text-2xl md:text-3xl font-bold mb-1"
        style={{ color: 'var(--color-text)' }}
      >
        {displayName}
      </motion.h1>

      {/* Username */}
      <motion.p
        className="text-sm mb-4"
        style={{ color: 'var(--color-text-muted)' }}
      >
        @{username}
      </motion.p>

      {/* Bio */}
      {bio && (
        <motion.p
          className="max-w-md mx-auto leading-relaxed"
          style={{ color: 'var(--color-text)' }}
        >
          {bio}
        </motion.p>
      )}

      {/* Stats (si activées) */}
      {layout?.showStats && profile.views > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-4 text-xs"
          style={{ color: 'var(--color-text-muted)' }}
        >
          {profile.views.toLocaleString()} vues
        </motion.div>
      )}
    </motion.div>
  );
};
