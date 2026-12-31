import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { APP_CONFIG } from '../../../core/config/app.config';
import { Button } from '../../../shared/ui/Button/Button';

/**
 * Sélecteur de type d'arrière-plan avec aperçus réalistes
 */
export const BackgroundPicker = ({ currentType, currentValue, onChange }) => {
  const [mediaUrl, setMediaUrl] = useState(currentValue || '');
  const types = Object.entries(APP_CONFIG.backgroundTypes);

  // Sync with parent value
  useEffect(() => {
    if (currentValue && currentValue !== mediaUrl) {
      setMediaUrl(currentValue);
    }
  }, [currentValue]);

  const getIcon = (type) => {
    switch (type) {
      case 'particles': return '✨';
      case 'gradient': return '🌈';
      case 'solid': return '⬜';
      case 'image': return '🖼️';
      case 'video': return '🎬';
      default: return '🎨';
    }
  };

  const getPreview = (type) => {
    switch (type) {
      case 'particles':
        return (
          <div className="absolute inset-0 bg-slate-900 overflow-hidden">
            {/* Simulation de particules */}
            <div className="absolute w-2 h-2 bg-purple-400/50 rounded-full top-1/4 left-1/4 animate-ping" style={{ animationDuration: '2s' }} />
            <div className="absolute w-1.5 h-1.5 bg-pink-400/50 rounded-full top-3/4 left-1/2 animate-ping" style={{ animationDuration: '3s', animationDelay: '0.5s' }} />
            <div className="absolute w-2 h-2 bg-blue-400/50 rounded-full top-1/2 left-3/4 animate-ping" style={{ animationDuration: '2.5s', animationDelay: '1s' }} />
            <div className="absolute w-1 h-1 bg-white/30 rounded-full top-1/3 left-2/3 animate-pulse" />
            <div className="absolute w-1.5 h-1.5 bg-cyan-400/40 rounded-full top-2/3 left-1/4 animate-pulse" style={{ animationDelay: '0.5s' }} />
            {/* Orbes flous */}
            <div className="absolute w-20 h-20 bg-purple-500/30 rounded-full blur-xl top-0 left-0" />
            <div className="absolute w-24 h-24 bg-pink-500/20 rounded-full blur-xl bottom-0 right-0" />
          </div>
        );
      case 'gradient':
        return (
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(-45deg, #ee7752, #e73c7e, #23a6d5, #23d5ab)',
              backgroundSize: '400% 400%',
              animation: 'gradient-shift 3s ease infinite'
            }}
          />
        );
      case 'solid':
        return (
          <div className="absolute inset-0 bg-slate-800 flex items-center justify-center">
            <span className="text-xs text-white/50">Couleur unie</span>
          </div>
        );
      case 'image':
        return (
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/80 to-purple-900/80 flex items-center justify-center">
            <div className="text-center">
              <span className="text-2xl">🖼️</span>
              <p className="text-xs text-white/70 mt-1">Image</p>
            </div>
          </div>
        );
      case 'video':
        return (
          <div className="absolute inset-0 bg-gradient-to-br from-red-900/80 to-orange-900/80 flex items-center justify-center">
            <div className="text-center">
              <span className="text-2xl">▶️</span>
              <p className="text-xs text-white/70 mt-1">Vidéo</p>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const handleTypeClick = (key) => {
    if (key !== currentType) {
      // Clear media URL when switching away from image/video
      if (key !== 'image' && key !== 'video') {
        setMediaUrl('');
        onChange({ backgroundType: key, backgroundValue: null });
      } else {
        onChange({ backgroundType: key, backgroundValue: mediaUrl || null });
      }
    }
  };

  const handleApplyMedia = () => {
    if (mediaUrl) {
      onChange({ backgroundType: currentType, backgroundValue: mediaUrl });
    }
  };

  const needsMediaUrl = currentType === 'image' || currentType === 'video';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {types.map(([key, config]) => {
          const isActive = currentType === key;

          return (
            <button
              key={key}
              onClick={() => handleTypeClick(key)}
              className={`
                relative p-4 rounded-2xl overflow-hidden
                border-2 transition-all duration-200 text-left
                ${isActive
                  ? 'border-green-500 bg-green-500/10 shadow-lg'
                  : 'border-white/10 hover:border-white/30 bg-white/5 hover:bg-white/10'
                }
              `}
            >
              {/* Badge actif */}
              {isActive && (
                <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-green-500 flex items-center justify-center shadow-lg z-10">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}

              {/* Mini aperçu */}
              <div className={`
                relative h-24 rounded-xl mb-3 overflow-hidden
                ${isActive ? 'ring-2 ring-green-500/50' : ''}
              `}>
                {getPreview(key)}
              </div>

              {/* Info */}
              <div className="flex items-start gap-3">
                <span className="text-2xl">{getIcon(key)}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-sm">{config.name}</p>
                    {isActive && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 font-medium">
                        Actif
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                    {config.description}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Options spécifiques pour image/video */}
      <AnimatePresence>
        {needsMediaUrl && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-4"
          >
            <div>
              <label className="block text-sm font-medium mb-2">
                {currentType === 'image' ? "URL de l'image" : 'URL de la vidéo (MP4)'}
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  placeholder={currentType === 'image'
                    ? 'https://exemple.com/image.jpg'
                    : 'https://exemple.com/video.mp4'
                  }
                  className="flex-1 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:border-[var(--color-primary)]"
                />
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleApplyMedia}
                  disabled={!mediaUrl}
                >
                  Appliquer
                </Button>
              </div>
            </div>

            {/* Preview de l'image/video */}
            {mediaUrl && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative rounded-xl overflow-hidden h-32"
              >
                {currentType === 'image' ? (
                  <img
                    src={mediaUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%23333" width="100" height="100"/><text x="50" y="55" text-anchor="middle" fill="%23666" font-size="12">Image non trouvée</text></svg>';
                    }}
                  />
                ) : (
                  <video
                    src={mediaUrl}
                    className="w-full h-full object-cover"
                    muted
                    loop
                    autoPlay
                    playsInline
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <span className="absolute bottom-2 left-2 text-xs text-white/80">
                  Aperçu
                </span>
              </motion.div>
            )}

            {/* Info */}
            <p className="text-xs text-[var(--color-text-muted)]">
              {currentType === 'image'
                ? 'Utilisez une URL publique (Unsplash, Imgur, etc.). Les images locales ne sont pas supportées.'
                : 'Utilisez une URL directe vers un fichier MP4. Les vidéos YouTube ne sont pas supportées.'
              }
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
