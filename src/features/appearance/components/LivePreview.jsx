import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../../../shared/ui/Button/Button';
import { Card } from '../../../shared/ui/Card/Card';

/**
 * Composant de prévisualisation en direct avec iframe
 * Affiche la page publique de l'utilisateur dans un iframe
 */
export const LivePreview = ({ url, isEnabled, onToggle }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [key, setKey] = useState(0);
  const iframeRef = useRef(null);

  // Réinitialiser l'état quand on active/désactive
  useEffect(() => {
    if (isEnabled) {
      setIsLoading(true);
      setHasError(false);
      setKey(prev => prev + 1);
    }
  }, [isEnabled]);

  const handleRefresh = () => {
    setIsLoading(true);
    setHasError(false);
    setKey(prev => prev + 1);
  };

  const handleIframeLoad = () => {
    setIsLoading(false);
    // Vérifier si l'iframe a bien chargé (pas une page d'erreur)
    try {
      const iframe = iframeRef.current;
      if (iframe && iframe.contentDocument) {
        // Si on peut accéder au contentDocument, c'est bon
        setHasError(false);
      }
    } catch (e) {
      // Erreur de sécurité CORS, c'est normal pour une iframe cross-origin
      // On considère que c'est OK si onLoad a été appelé
      setHasError(false);
    }
  };

  const handleIframeError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  return (
    <Card glass className="overflow-hidden">
      {/* Header avec contrôles */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h4 className="font-semibold flex items-center gap-2">
            👁️ Aperçu en direct
            {isEnabled && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 font-medium animate-pulse">
                Live
              </span>
            )}
          </h4>
          <p className="text-sm text-[var(--color-text-muted)]">
            {isEnabled 
              ? 'Visualisez votre page avec votre thème personnalisé'
              : 'Activez le mode preview pour voir votre page'
            }
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isEnabled && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRefresh}
              leftIcon={<span>🔄</span>}
            >
              Rafraîchir
            </Button>
          )}
          <Button
            variant={isEnabled ? 'secondary' : 'primary'}
            size="sm"
            onClick={onToggle}
            leftIcon={<span>{isEnabled ? '🎨' : '👁️'}</span>}
          >
            {isEnabled ? 'Désactiver preview' : 'Activer preview'}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => window.open(url, '_blank')}
          >
            Ouvrir →
          </Button>
        </div>
      </div>

      {/* Zone de preview */}
      <div className="relative bg-black/50">
        <AnimatePresence mode="wait">
          {isEnabled ? (
            <motion.div
              key="preview"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative"
            >
              {/* Overlay de chargement */}
              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-[var(--color-background)] z-10">
                  <div className="text-center">
                    <div className="w-10 h-10 border-4 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                    <p className="text-sm text-[var(--color-text-muted)]">Chargement...</p>
                  </div>
                </div>
              )}

              {/* Message d'erreur */}
              {hasError && (
                <div className="absolute inset-0 flex items-center justify-center bg-[var(--color-background)] z-10">
                  <div className="text-center p-6">
                    <div className="text-4xl mb-3">⚠️</div>
                    <p className="text-sm text-red-400 mb-3">Impossible de charger l'aperçu</p>
                    <Button variant="primary" size="sm" onClick={handleRefresh}>
                      Réessayer
                    </Button>
                  </div>
                </div>
              )}

              {/* Iframe */}
              <iframe
                ref={iframeRef}
                key={key}
                src={url}
                className="w-full h-[500px] border-0 bg-[var(--color-background)]"
                onLoad={handleIframeLoad}
                onError={handleIframeError}
                sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                title="Aperçu de votre page"
              />

              {/* Barre d'infos */}
              <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent pointer-events-none">
                <p className="text-xs text-white/70 text-center truncate px-4">
                  {url}
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="disabled"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-[300px] flex items-center justify-center p-8"
            >
              <div className="text-center max-w-md">
                <div className="text-5xl mb-4">🎨</div>
                <h5 className="font-semibold text-lg mb-2">Mode Admin actif</h5>
                <p className="text-sm text-[var(--color-text-muted)] mb-4">
                  Vous utilisez actuellement le thème admin (midnight). 
                  Activez le mode preview pour voir votre page avec vos personnalisations.
                </p>
                <Button
                  variant="primary"
                  onClick={onToggle}
                  leftIcon={<span>👁️</span>}
                >
                  Activer l'aperçu
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Barre d'état */}
      <div className="px-4 py-2 bg-white/5 border-t border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
          <span className={`w-2 h-2 rounded-full ${isEnabled ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`} />
          {isEnabled ? 'Preview actif - Thème personnalisé' : 'Admin - Thème par défaut'}
        </div>
        {isEnabled && (
          <button
            onClick={onToggle}
            className="text-xs text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
          >
            Revenir au thème admin
          </button>
        )}
      </div>
    </Card>
  );
};
