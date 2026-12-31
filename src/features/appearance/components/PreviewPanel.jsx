import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../../../shared/ui/Button/Button';
import { Card } from '../../../shared/ui/Card/Card';

/**
 * Panneau de prévisualisation en direct
 * Affiche la page publique dans une iframe avec contrôles Desktop/Mobile
 */
export const PreviewPanel = ({
  previewUrl,
  publicUrl,
  isEnabled,
  viewMode,
  isRefreshing,
  iframeKey,
  dimensions,
  onToggle,
  onRefresh,
  onSetDesktop,
  onSetMobile
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [showOverlay, setShowOverlay] = useState(false);
  
  // Reset loading state when iframe key changes
  useEffect(() => {
    setIsLoading(true);
  }, [iframeKey]);
  
  // Handle iframe load
  const handleLoad = () => {
    setIsLoading(false);
  };
  
  // Handle manual refresh with animation
  const handleRefresh = () => {
    setShowOverlay(true);
    onRefresh();
    setTimeout(() => setShowOverlay(false), 300);
  };
  
  // Desktop icon
  const DesktopIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
      <line x1="8" y1="21" x2="16" y2="21"/>
      <line x1="12" y1="17" x2="12" y2="21"/>
    </svg>
  );
  
  // Mobile icon
  const MobileIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="2" width="14" height="20" rx="2" ry="2"/>
      <line x1="12" y1="18" x2="12.01" y2="18"/>
    </svg>
  );
  
  // Refresh icon
  const RefreshIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={isRefreshing ? 'animate-spin' : ''}>
      <polyline points="23 4 23 10 17 10"/>
      <polyline points="1 20 1 14 7 14"/>
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
    </svg>
  );
  
  // External link icon
  const ExternalIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
      <polyline points="15 3 21 3 21 9"/>
      <line x1="10" y1="14" x2="21" y2="3"/>
    </svg>
  );
  
  // Eye icon
  const EyeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  );
  
  // Eye off icon
  const EyeOffIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  );

  // Detect if on small screen (mobile device viewing preview)
  const [isSmallScreen, setIsSmallScreen] = useState(false);

  useEffect(() => {
    const check = () => setIsSmallScreen(window.innerWidth < 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  return (
    <div className="h-full flex flex-col">
      {/* Header avec contrôles */}
      <div className="flex items-center justify-between px-3 py-2 lg:p-4 border-b border-white/10 bg-white/5">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-sm lg:text-base text-[var(--color-text)] flex items-center gap-2">
            <EyeIcon />
            <span className="hidden lg:inline">Aperçu en direct</span>
            <span className="lg:hidden">Aperçu</span>
            {isEnabled && (
              <span className="text-[10px] lg:text-xs px-1.5 lg:px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 font-medium animate-pulse">
                Live
              </span>
            )}
          </h3>
        </div>

        <div className="flex items-center gap-1.5 lg:gap-2">
          {/* Toggle Desktop/Mobile — hidden on small screens since we force mobile */}
          {isEnabled && !isSmallScreen && (
            <div className="flex items-center bg-black/30 rounded-lg p-0.5 lg:p-1 mr-1 lg:mr-2">
              <button
                onClick={onSetDesktop}
                className={`
                  flex items-center gap-1.5 px-2 lg:px-3 py-1 lg:py-1.5 rounded-md text-sm font-medium transition-all cursor-pointer
                  ${viewMode === 'desktop'
                    ? 'bg-[var(--color-primary)] text-white shadow-sm'
                    : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                  }
                `}
                title="Vue bureau"
              >
                <DesktopIcon />
                <span className="hidden xl:inline">Desktop</span>
              </button>
              <button
                onClick={onSetMobile}
                className={`
                  flex items-center gap-1.5 px-2 lg:px-3 py-1 lg:py-1.5 rounded-md text-sm font-medium transition-all cursor-pointer
                  ${viewMode === 'mobile'
                    ? 'bg-[var(--color-primary)] text-white shadow-sm'
                    : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                  }
                `}
                title="Vue mobile"
              >
                <MobileIcon />
                <span className="hidden xl:inline">Mobile</span>
              </button>
            </div>
          )}

          {/* Bouton Refresh */}
          {isEnabled && (
            <button
              onClick={handleRefresh}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer"
              title="Rafraîchir"
            >
              <RefreshIcon />
            </button>
          )}

          {/* Bouton Ouvrir — icon only */}
          <button
            onClick={() => window.open(publicUrl, '_blank')}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer"
            title="Ouvrir dans un nouvel onglet"
          >
            <ExternalIcon />
          </button>
        </div>
      </div>
      
      {/* Zone de preview */}
      <div className="flex-1 relative bg-black/30 overflow-hidden">
        <AnimatePresence mode="wait">
          {isEnabled ? (
            <motion.div
              key="preview-active"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center p-1 lg:p-4"
            >
              {/* Container avec dimensions adaptatives */}
              <div
                className={`
                  relative bg-[var(--color-background)] overflow-hidden shadow-2xl
                  transition-all duration-300 ease-out
                  ${isSmallScreen
                    ? 'rounded-lg w-full h-full'
                    : viewMode === 'mobile'
                      ? 'border-8 border-gray-800 rounded-[2rem]'
                      : 'rounded-xl'
                  }
                `}
                style={isSmallScreen ? { width: '100%', height: '100%' } : {
                  width: dimensions.width,
                  height: dimensions.height,
                  maxWidth: '100%',
                  maxHeight: '100%'
                }}
              >
                {/* Notch pour mobile — desktop preview only */}
                {viewMode === 'mobile' && !isSmallScreen && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-gray-800 rounded-b-2xl z-10" />
                )}
                
                {/* Overlay de chargement */}
                <AnimatePresence>
                  {(isLoading || showOverlay) && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 flex items-center justify-center bg-[var(--color-background)] z-20"
                    >
                      <div className="text-center">
                        <div className="w-10 h-10 border-4 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                        <p className="text-sm text-[var(--color-text-muted)]">Chargement...</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                
                {/* Iframe */}
                <iframe
                  key={iframeKey}
                  src={previewUrl}
                  className="w-full h-full border-0"
                  onLoad={handleLoad}
                  title="Aperçu de votre page"
                  style={{
                    borderRadius: isSmallScreen ? 0 : viewMode === 'mobile' ? '1.5rem' : '0.5rem'
                  }}
                />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="preview-disabled"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center p-4 lg:p-8"
            >
              <Card glass className="max-w-md text-center p-6 lg:p-8">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center">
                  <svg className="w-8 h-8 text-[var(--color-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <h4 className="text-lg lg:text-xl font-semibold mb-2 text-[var(--color-text)]">
                  Aperçu désactivé
                </h4>
                <p className="text-sm text-[var(--color-text-muted)] mb-5">
                  Activez le mode preview pour voir vos modifications en temps réel.
                </p>
                <div className="flex flex-col gap-2">
                  <Button
                    variant="primary"
                    onClick={onToggle}
                    leftIcon={<EyeIcon />}
                  >
                    Activer l'aperçu
                  </Button>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    Mise à jour auto toutes les 2s
                  </p>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      {/* Footer avec info — compact on mobile */}
      <div className="px-3 py-1.5 lg:px-4 lg:py-2 bg-white/5 border-t border-white/10 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 text-[var(--color-text-muted)]">
          <span className={`w-2 h-2 rounded-full flex-shrink-0 ${isEnabled ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`} />
          {isEnabled ? (
            <>
              <span>Live</span>
              {!isSmallScreen && (
                <>
                  <span>•</span>
                  <span>{viewMode === 'mobile' ? '375px' : 'Desktop'}</span>
                </>
              )}
            </>
          ) : (
            <span>Désactivé</span>
          )}
        </div>
        <div className="text-[var(--color-text-muted)] truncate max-w-[140px] sm:max-w-[200px] lg:max-w-md">
          {publicUrl}
        </div>
      </div>
    </div>
  );
};
