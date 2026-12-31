import { useState, useEffect, useCallback, useRef } from 'react';
import { useProfile } from './useProfile';
import { useLinks } from './useLinks';
import { useAuth } from '../context/AuthContext';

/**
 * Hook pour gérer la prévisualisation en direct
 * Gère le mode (desktop/mobile), le refresh auto, et la synchronisation
 */
export const useLivePreview = (options = {}) => {
  const { autoRefreshInterval = 2000 } = options;

  const { profile } = useProfile();
  const { links } = useLinks();
  const { currentUser } = useAuth();

  // État du mode preview
  // Default to mobile view on small screens (< 1024px)
  const [isPreviewEnabled, setIsPreviewEnabled] = useState(true);
  const [viewMode, setViewMode] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 1024 ? 'mobile' : 'desktop'
  );
  const [iframeKey, setIframeKey] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Refs pour le timer et la dernière mise à jour
  const autoRefreshTimerRef = useRef(null);
  const lastUpdateRef = useRef(Date.now());
  const hasChangesRef = useRef(false);
  const prevSnapshotRef = useRef(null);

  // Utiliser le linkSlug de l'utilisateur authentifié (route réelle)
  // Fallback sur profile.username si pas connecté
  const slug = currentUser?.linkSlug || profile?.username;

  // Générer l'URL de preview
  const previewUrl = slug
    ? `/${slug}?preview=true&t=${iframeKey}`
    : `/?preview=true&t=${iframeKey}`;

  // URL publique pour "Ouvrir dans nouvel onglet"
  const publicUrl = slug
    ? `/${slug}`
    : '/';
  
  /**
   * Force le rafraîchissement de l'iframe
   */
  const refreshPreview = useCallback(() => {
    setIsRefreshing(true);
    setIframeKey(prev => prev + 1);
    lastUpdateRef.current = Date.now();
    hasChangesRef.current = false;
    
    // Simuler un délai de chargement
    setTimeout(() => {
      setIsRefreshing(false);
    }, 500);
  }, []);
  
  /**
   * Toggle le mode preview
   */
  const togglePreview = useCallback(() => {
    setIsPreviewEnabled(prev => !prev);
  }, []);
  
  /**
   * Change le mode de vue (desktop/mobile)
   */
  const setDesktopMode = useCallback(() => {
    setViewMode('desktop');
  }, []);
  
  const setMobileMode = useCallback(() => {
    setViewMode('mobile');
  }, []);
  
  const toggleViewMode = useCallback(() => {
    setViewMode(prev => prev === 'desktop' ? 'mobile' : 'desktop');
  }, []);
  
  /**
   * Marque qu'il y a des changements en attente
   */
  const markHasChanges = useCallback(() => {
    hasChangesRef.current = true;
  }, []);
  
  // Auto-refresh toutes les X secondes si des changements sont détectés
  useEffect(() => {
    if (!isPreviewEnabled) {
      if (autoRefreshTimerRef.current) {
        clearInterval(autoRefreshTimerRef.current);
        autoRefreshTimerRef.current = null;
      }
      return;
    }
    
    autoRefreshTimerRef.current = setInterval(() => {
      if (hasChangesRef.current) {
        refreshPreview();
      }
    }, autoRefreshInterval);
    
    return () => {
      if (autoRefreshTimerRef.current) {
        clearInterval(autoRefreshTimerRef.current);
      }
    };
  }, [isPreviewEnabled, autoRefreshInterval, refreshPreview]);
  
  // Détecter les changements réels dans profile ou links via JSON snapshot
  useEffect(() => {
    const snapshot = JSON.stringify({ profile, links });
    if (prevSnapshotRef.current !== null && prevSnapshotRef.current !== snapshot) {
      hasChangesRef.current = true;
    }
    prevSnapshotRef.current = snapshot;
  }, [profile, links]);
  
  // Dimensions selon le mode — mobile simule un iPhone (375×812)
  const dimensions = viewMode === 'mobile'
    ? { width: '375px', height: '812px' }
    : { width: '100%', height: '100%' };
  
  return {
    // État
    isPreviewEnabled,
    viewMode,
    isRefreshing,
    iframeKey,
    
    // URLs
    previewUrl,
    publicUrl,
    
    // Dimensions
    dimensions,
    
    // Actions
    refreshPreview,
    togglePreview,
    setDesktopMode,
    setMobileMode,
    toggleViewMode,
    markHasChanges,
    
    // Info
    lastUpdate: lastUpdateRef.current,
    hasPendingChanges: hasChangesRef.current
  };
};
