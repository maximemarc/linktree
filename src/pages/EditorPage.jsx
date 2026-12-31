import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useCallback } from 'react';
import { Button } from '../shared/ui/Button/Button';
import { HistoryToolbar, HistoryToast } from '../shared/ui/HistoryControls/HistoryControls';
import { ProfileEditor, SEOEditor } from '../features/profile/components';
import { AppearanceEditor } from '../features/appearance/components';
import { LinksEditor } from '../features/links/components';
import { WidgetsEditor } from '../features/widgets/components';
import { PreviewPanel } from '../features/appearance/components/PreviewPanel';
import { useLivePreview } from '../core/hooks/useLivePreview';

/**
 * Contexte pour partager l'état de l'historique entre les sections
 * Chaque section a son propre historique
 */
const createSectionHistory = () => ({
  profile: null,
  links: null,
  appearance: null,
  widgets: null,
  seo: null
});

/**
 * Page d'édition avec mode split-screen et Undo/Redo
 * Affiche l'éditeur à gauche et la preview en direct à droite
 * Supporte Ctrl+Z / Ctrl+Shift+Z pour Undo/Redo
 */
export const EditorPage = () => {
  const { section = 'profile' } = useParams();
  const navigate = useNavigate();
  
  // État de l'historique pour chaque section
  const [histories, setHistories] = useState(createSectionHistory());
  const [lastAction, setLastAction] = useState(null);
  const [showToast, setShowToast] = useState(false);
  
  // Hook pour la gestion de la preview
  const preview = useLivePreview({ autoRefreshInterval: 2000 });

  const sections = [
    { id: 'profile', label: 'Profil', shortLabel: 'Profil', description: 'Informations de base', icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>
    ) },
    { id: 'links', label: 'Liens', shortLabel: 'Liens', description: 'Gérer vos liens', icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m9.86-2.06a4.5 4.5 0 00-1.242-7.244l-4.5-4.5a4.5 4.5 0 00-6.364 6.364L4.34 8.374" /></svg>
    ) },
    { id: 'appearance', label: 'Apparence', shortLabel: 'Style', description: 'Thèmes et styles', icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.395m3.42 3.42a15.995 15.995 0 004.764-4.648l3.876-5.814a1.151 1.151 0 00-1.597-1.597L14.146 6.32a15.996 15.996 0 00-4.649 4.763m3.42 3.42a6.776 6.776 0 00-3.42-3.42" /></svg>
    ) },
    { id: 'widgets', label: 'Widgets', shortLabel: 'Widgets', description: 'Modules additionnels', icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M14.25 6.087c0-.355.186-.676.401-.959.221-.29.349-.634.349-1.003 0-1.036-1.007-1.875-2.25-1.875s-2.25.84-2.25 1.875c0 .369.128.713.349 1.003.215.283.401.604.401.959v0a.64.64 0 01-.657.643 48.491 48.491 0 01-4.163-.3c.186 1.613.598 3.16 1.21 4.607" /></svg>
    ) },
    { id: 'seo', label: 'SEO', shortLabel: 'SEO', description: 'Référencement', icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" /></svg>
    ) }
  ];

  const currentSection = sections.find(s => s.id === section) || sections[0];
  
  // Récupérer l'historique actuel
  const currentHistory = histories[section] || { canUndo: false, canRedo: false, historySize: 1, currentIndex: 0 };

  // Mettre à jour l'état de l'historique pour la section active
  // Bails out (returns same ref) when values haven't changed to prevent re-renders
  const updateHistoryState = useCallback((sectionId, historyState) => {
    setHistories(prev => {
      const current = prev[sectionId];
      if (current &&
          current.canUndo === historyState.canUndo &&
          current.canRedo === historyState.canRedo &&
          current.historySize === historyState.historySize &&
          current.currentIndex === historyState.currentIndex) {
        return prev;
      }
      return { ...prev, [sectionId]: historyState };
    });
  }, []);

  // Gérer Undo
  const handleUndo = useCallback(() => {
    if (currentHistory.canUndo) {
      setLastAction('undo');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2000);
      
      // Dispatcher un événement personnalisé que les éditeurs écoutent
      window.dispatchEvent(new CustomEvent('editor:undo', { detail: { section } }));
    }
  }, [currentHistory.canUndo, section]);

  // Gérer Redo
  const handleRedo = useCallback(() => {
    if (currentHistory.canRedo) {
      setLastAction('redo');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2000);
      
      // Dispatcher un événement personnalisé que les éditeurs écoutent
      window.dispatchEvent(new CustomEvent('editor:redo', { detail: { section } }));
    }
  }, [currentHistory.canRedo, section]);

  // Stable callback for history changes — avoids infinite re-render loop
  const handleHistoryChange = useCallback((state) => {
    updateHistoryState(section, state);
  }, [section, updateHistoryState]);

  // Rendu du contenu selon la section avec gestion de l'historique
  const renderContent = () => {
    const commonProps = {
      onHistoryChange: handleHistoryChange
    };

    switch (section) {
      case 'profile':
        return <ProfileEditor {...commonProps} />;
      case 'links':
        return <LinksEditor {...commonProps} />;
      case 'appearance':
        return <AppearanceEditor {...commonProps} />;
      case 'widgets':
        return <WidgetsEditor {...commonProps} />;
      case 'seo':
        return <SEOEditor {...commonProps} />;
      default:
        return <ProfileEditor {...commonProps} />;
    }
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden" style={{ background: 'var(--color-background)' }}>
      <Helmet>
        <title>Éditeur - MediaLink</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      {/* Header */}
      <header className="flex items-center justify-between px-3 sm:px-6 py-2 sm:py-3 border-b border-white/10 bg-white/5">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Button variant="ghost" size="sm" onClick={() => navigate('/admin')} className="flex-shrink-0">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            <span className="hidden sm:inline">Retour</span>
          </Button>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-lg font-bold truncate" style={{ color: 'var(--color-text)' }}>
              {currentSection.label}
            </h1>
            <p className="text-xs hidden sm:block" style={{ color: 'var(--color-text-muted)' }}>
              {currentSection.description}
            </p>
          </div>
        </div>

        {/* Contrôles d'historique */}
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          <HistoryToolbar
            canUndo={currentHistory.canUndo}
            canRedo={currentHistory.canRedo}
            onUndo={handleUndo}
            onRedo={handleRedo}
            historySize={currentHistory.historySize || 1}
            currentIndex={currentHistory.currentIndex || 0}
          />
        </div>
      </header>

      {/* Layout Split-Screen */}
      <div className="flex-1 flex overflow-hidden">
        {/* Panneau de gauche : Éditeur */}
        <div
          className={`
            flex flex-col min-w-0 min-h-0 transition-all duration-300 ease-in-out
            ${preview.isPreviewEnabled ? 'hidden lg:flex lg:w-1/2 lg:flex-shrink-0' : 'w-full flex-1'}
          `}
        >
          {/* Navigation des sections */}
          <nav className="px-2 sm:px-6 py-2 sm:py-3 border-b border-white/10 overflow-x-auto scrollbar-none">
            <div className="flex items-center gap-1 sm:gap-2">
              {sections.map((s) => (
                <button
                  key={s.id}
                  onClick={() => navigate(`/admin/edit/${s.id}`)}
                  className={`
                    whitespace-nowrap px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 flex items-center gap-1.5 cursor-pointer
                    ${section === s.id
                      ? 'bg-[var(--color-primary)] text-white shadow-lg shadow-[var(--color-primary)]/25'
                      : 'hover:bg-white/5 text-[var(--color-text)]'
                    }
                  `}
                >
                  <span className="sm:hidden" aria-hidden="true">{s.icon}</span>
                  <span className="sm:hidden">{s.shortLabel}</span>
                  <span className="hidden sm:inline">{s.label}</span>
                </button>
              ))}
            </div>
          </nav>
          
          {/* Info historique — desktop only */}
          <div className="hidden sm:flex px-6 py-2 border-b border-white/10 bg-white/5 items-center justify-between">
            <p className="text-xs text-[var(--color-text-muted)]">
              {currentHistory.canUndo
                ? 'Ctrl+Z pour annuler, Ctrl+Shift+Z pour rétablir'
                : 'Les modifications sont automatiquement sauvegardées'
              }
            </p>
          </div>
          
          {/* Contenu de l'éditeur */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-6 pb-20 lg:pb-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={section}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="max-w-2xl mx-auto"
              >
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Panneau de droite : Preview */}
        <div
          className={`
            lg:border-l border-white/10 bg-black/20 transition-all duration-300 ease-in-out min-h-0
            ${preview.isPreviewEnabled
              ? 'flex flex-col w-full lg:w-1/2 lg:flex-shrink-0'
              : 'hidden'
            }
          `}
        >
          <PreviewPanel
            previewUrl={preview.previewUrl}
            publicUrl={preview.publicUrl}
            isEnabled={preview.isPreviewEnabled}
            viewMode={preview.viewMode}
            isRefreshing={preview.isRefreshing}
            iframeKey={preview.iframeKey}
            dimensions={preview.dimensions}
            onToggle={preview.togglePreview}
            onRefresh={preview.refreshPreview}
            onSetDesktop={preview.setDesktopMode}
            onSetMobile={preview.setMobileMode}
          />
        </div>
      </div>
      
      {/* FAB preview toggle — mobile only */}
      <div className="lg:hidden fixed bottom-4 right-4 z-40">
        <button
          onClick={preview.togglePreview}
          className="flex items-center gap-2 px-4 py-3 rounded-full shadow-lg shadow-black/30 font-medium text-sm text-white transition-all active:scale-95 cursor-pointer"
          style={{ background: 'var(--color-primary)' }}
          aria-label={preview.isPreviewEnabled ? 'Retour à l\'éditeur' : 'Voir l\'aperçu'}
        >
          {preview.isPreviewEnabled ? (
            <>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
              </svg>
              Éditer
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Aperçu
            </>
          )}
        </button>
      </div>
      
      {/* Toast de notification Undo/Redo */}
      <HistoryToast 
        action={lastAction} 
        visible={showToast} 
        onClose={() => setShowToast(false)} 
      />
    </div>
  );
};
