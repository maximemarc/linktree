import { useState, useCallback, useRef, useEffect } from 'react';

/**
 * Hook pour gérer l'historique des modifications (Undo/Redo)
 * 
 * @template T
 * @param {T} initialState - État initial
 * @param {Object} options - Options de configuration
 * @param {number} options.maxHistory - Nombre maximum d'états dans l'historique (défaut: 50)
 * @param {boolean} options.enableKeyboardShortcuts - Activer les raccourcis clavier (défaut: true)
 * @returns {Object} - États et fonctions de contrôle
 */
export const useHistory = (initialState, options = {}) => {
  const { maxHistory = 50, enableKeyboardShortcuts = true } = options;
  
  // Historique des états
  const [history, setHistory] = useState([initialState]);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  // Ref pour éviter les boucles infinies lors des mises à jour
  const isUpdatingRef = useRef(false);
  const lastSavedStateRef = useRef(initialState);
  
  // État actuel (dérivé de l'historique)
  const state = history[currentIndex];
  
  // Flags pour savoir si on peut undo/redo
  const canUndo = currentIndex > 0;
  const canRedo = currentIndex < history.length - 1;
  
  /**
   * Ajoute un nouvel état à l'historique
   * Supprime les états "futurs" si on était en mode redo
   */
  const push = useCallback((newState) => {
    if (isUpdatingRef.current) return;
    
    isUpdatingRef.current = true;
    
    setHistory(prevHistory => {
      // Couper l'historique au point actuel (supprime les états futurs)
      const newHistory = prevHistory.slice(0, currentIndex + 1);
      
      // Ajouter le nouvel état
      newHistory.push(newState);
      
      // Limiter la taille de l'historique
      if (newHistory.length > maxHistory) {
        newHistory.shift();
      }
      
      return newHistory;
    });
    
    setCurrentIndex(prev => {
      const newIndex = Math.min(prev + 1, maxHistory - 1);
      return newIndex;
    });
    
    lastSavedStateRef.current = newState;
    
    // Réinitialiser le flag après le prochain render
    setTimeout(() => {
      isUpdatingRef.current = false;
    }, 0);
  }, [currentIndex, maxHistory]);
  
  /**
   * Met à jour l'état actuel (fonctionnel ou direct)
   * Equivalent à setState mais avec historique
   */
  const setState = useCallback((updater) => {
    const newState = updater instanceof Function 
      ? updater(state)
      : updater;
    
    // Ne pas ajouter si c'est identique
    if (JSON.stringify(newState) === JSON.stringify(state)) {
      return;
    }
    
    push(newState);
  }, [state, push]);
  
  /**
   * Annule la dernière action (Undo)
   */
  const undo = useCallback(() => {
    if (!canUndo) return;
    
    isUpdatingRef.current = true;
    setCurrentIndex(prev => prev - 1);
    
    setTimeout(() => {
      isUpdatingRef.current = false;
    }, 0);
  }, [canUndo]);
  
  /**
   * Refait l'action annulée (Redo)
   */
  const redo = useCallback(() => {
    if (!canRedo) return;
    
    isUpdatingRef.current = true;
    setCurrentIndex(prev => prev + 1);
    
    setTimeout(() => {
      isUpdatingRef.current = false;
    }, 0);
  }, [canRedo]);
  
  /**
   * Réinitialise l'historique à l'état initial
   */
  const reset = useCallback((newInitialState = initialState) => {
    isUpdatingRef.current = true;
    setHistory([newInitialState]);
    setCurrentIndex(0);
    lastSavedStateRef.current = newInitialState;
    
    setTimeout(() => {
      isUpdatingRef.current = false;
    }, 0);
  }, [initialState]);
  
  /**
   * Efface tout l'historique sauf l'état actuel
   */
  const clearHistory = useCallback(() => {
    isUpdatingRef.current = true;
    setHistory([state]);
    setCurrentIndex(0);
    
    setTimeout(() => {
      isUpdatingRef.current = false;
    }, 0);
  }, [state]);
  
  // Raccourcis clavier (Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y)
  useEffect(() => {
    if (!enableKeyboardShortcuts) return;
    
    const handleKeyDown = (event) => {
      // Ctrl/Cmd + Z (Undo)
      if ((event.ctrlKey || event.metaKey) && event.key === 'z' && !event.shiftKey) {
        event.preventDefault();
        undo();
      }
      
      // Ctrl/Cmd + Shift + Z (Redo)
      else if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key === 'z') {
        event.preventDefault();
        redo();
      }
      
      // Ctrl/Cmd + Y (Redo alternatif)
      else if ((event.ctrlKey || event.metaKey) && event.key === 'y') {
        event.preventDefault();
        redo();
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enableKeyboardShortcuts, undo, redo]);
  
  return {
    // État
    state,
    history,
    currentIndex,
    
    // Flags
    canUndo,
    canRedo,
    
    // Actions
    setState,
    push,
    undo,
    redo,
    reset,
    clearHistory,
    
    // Info
    historySize: history.length,
    maxHistory
  };
};

/**
 * Hook spécialisé pour l'historique des liens
 * Gère les opérations CRUD spécifiques aux liens
 */
export const useLinksHistory = (initialLinks = [], options = {}) => {
  const history = useHistory(initialLinks, options);
  
  /**
   * Ajoute un nouveau lien
   */
  const addLink = useCallback((link) => {
    const newLink = {
      isActive: true,
      isPinned: false,
      ...link,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };

    history.setState(prevLinks => [...prevLinks, newLink]);
    return newLink.id;
  }, [history]);
  
  /**
   * Met à jour un lien existant
   */
  const updateLink = useCallback((id, updates) => {
    history.setState(prevLinks => 
      prevLinks.map(link => 
        link.id === id 
          ? { ...link, ...updates, updatedAt: new Date().toISOString() }
          : link
      )
    );
  }, [history]);
  
  /**
   * Supprime un lien
   */
  const deleteLink = useCallback((id) => {
    history.setState(prevLinks => prevLinks.filter(link => link.id !== id));
  }, [history]);
  
  /**
   * Réordonne les liens
   */
  const reorderLinks = useCallback((newOrder) => {
    history.setState(newOrder);
  }, [history]);
  
  /**
   * Épingle/désépinglé un lien
   */
  const togglePin = useCallback((id) => {
    history.setState(prevLinks => 
      prevLinks.map(link => 
        link.id === id 
          ? { ...link, isPinned: !link.isPinned }
          : link
      )
    );
  }, [history]);
  
  /**
   * Active/désactive un lien
   */
  const toggleActive = useCallback((id) => {
    history.setState(prevLinks => 
      prevLinks.map(link => 
        link.id === id 
          ? { ...link, isActive: !link.isActive }
          : link
      )
    );
  }, [history]);
  
  return {
    ...history,
    links: history.state,
    addLink,
    updateLink,
    deleteLink,
    reorderLinks,
    togglePin,
    toggleActive
  };
};

/**
 * Hook spécialisé pour l'historique du profil
 */
export const useProfileHistory = (initialProfile = {}, options = {}) => {
  const history = useHistory(initialProfile, options);
  
  /**
   * Met à jour une ou plusieurs propriétés du profil
   */
  const updateProfile = useCallback((updates) => {
    history.setState(prev => ({
      ...prev,
      ...updates,
      updatedAt: new Date().toISOString()
    }));
  }, [history]);
  
  /**
   * Met à jour le thème
   */
  const updateTheme = useCallback((themeUpdates) => {
    history.setState(prev => ({
      ...prev,
      theme: { ...prev.theme, ...themeUpdates },
      updatedAt: new Date().toISOString()
    }));
  }, [history]);
  
  /**
   * Met à jour la disposition
   */
  const updateLayout = useCallback((layoutUpdates) => {
    history.setState(prev => ({
      ...prev,
      layout: { ...prev.layout, ...layoutUpdates },
      updatedAt: new Date().toISOString()
    }));
  }, [history]);
  
  /**
   * Met à jour les widgets
   */
  const updateWidgets = useCallback((widgets) => {
    history.setState(prev => ({
      ...prev,
      widgets,
      updatedAt: new Date().toISOString()
    }));
  }, [history]);
  
  return {
    ...history,
    profile: history.state,
    updateProfile,
    updateTheme,
    updateLayout,
    updateWidgets
  };
};
