import { useCallback, useMemo } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { STORAGE_KEYS } from '../config/app.config';
import { generateId, detectLinkType, getDefaultIcon } from '../utils/helpers';

// Liens par défaut - vide pour nouveaux utilisateurs
const defaultLinks = [];

/**
 * Hook pour gérer les liens
 * Gère le CRUD complet avec persistance localStorage
 * 
 * @returns {object} - Méthodes et données des liens
 */
export const useLinks = () => {
  const [links, setLinks] = useLocalStorage(STORAGE_KEYS.LINKS, defaultLinks);

  // Ajoute un nouveau lien
  const addLink = useCallback((linkData) => {
    const newLink = {
      id: generateId(),
      isActive: true,
      isPinned: false,
      order: 0,
      ...linkData,
      clicks: 0,
      createdAt: new Date().toISOString()
    };

    setLinks(prev => [...prev, newLink]);
    return newLink.id;
  }, [setLinks]);

  // Crée un lien rapidement avec détection automatique
  const quickAddLink = useCallback((url, title = '') => {
    const type = detectLinkType(url);
    const newLink = {
      id: generateId(),
      title: title || `Lien ${type}`,
      url,
      type,
      icon: getDefaultIcon(type),
      color: null,
      isPinned: false,
      isActive: true,
      order: links.length,
      clicks: 0,
      createdAt: new Date().toISOString()
    };
    
    setLinks(prev => [...prev, newLink]);
    return newLink.id;
  }, [setLinks, links.length]);

  // Met à jour un lien existant
  const updateLink = useCallback((id, updates) => {
    setLinks(prev => prev.map(link => 
      link.id === id 
        ? { 
            ...link, 
            ...updates, 
            updatedAt: new Date().toISOString() 
          }
        : link
    ));
  }, [setLinks]);

  // Supprime un lien
  const deleteLink = useCallback((id) => {
    setLinks(prev => prev.filter(link => link.id !== id));
  }, [setLinks]);

  // Réordonne les liens
  const reorderLinks = useCallback((newOrder) => {
    setLinks(newOrder.map((link, index) => ({ ...link, order: index })));
  }, [setLinks]);

  // Déplace un lien vers le haut
  const moveUp = useCallback((id) => {
    setLinks(prev => {
      const index = prev.findIndex(link => link.id === id);
      if (index <= 0) return prev;
      
      const newLinks = [...prev];
      [newLinks[index - 1], newLinks[index]] = [newLinks[index], newLinks[index - 1]];
      return newLinks.map((link, i) => ({ ...link, order: i }));
    });
  }, [setLinks]);

  // Déplace un lien vers le bas
  const moveDown = useCallback((id) => {
    setLinks(prev => {
      const index = prev.findIndex(link => link.id === id);
      if (index >= prev.length - 1) return prev;
      
      const newLinks = [...prev];
      [newLinks[index], newLinks[index + 1]] = [newLinks[index + 1], newLinks[index]];
      return newLinks.map((link, i) => ({ ...link, order: i }));
    });
  }, [setLinks]);

  // Incrémente le compteur de clics
  const incrementClicks = useCallback((id) => {
    setLinks(prev => prev.map(link =>
      link.id === id
        ? { 
            ...link, 
            clicks: (link.clicks || 0) + 1, 
            lastClickedAt: new Date().toISOString() 
          }
        : link
    ));
  }, [setLinks]);

  // Épingle/désépingler un lien
  const togglePin = useCallback((id) => {
    setLinks(prev => prev.map(link =>
      link.id === id ? { ...link, isPinned: !link.isPinned } : link
    ));
  }, [setLinks]);

  // Active/désactive un lien
  const toggleActive = useCallback((id) => {
    setLinks(prev => prev.map(link =>
      link.id === id ? { ...link, isActive: !link.isActive } : link
    ));
  }, [setLinks]);

  // Duplique un lien
  const duplicateLink = useCallback((id) => {
    setLinks(prev => {
      const linkToDuplicate = prev.find(link => link.id === id);
      if (!linkToDuplicate) return prev;
      
      const newLink = {
        ...linkToDuplicate,
        id: generateId(),
        title: `${linkToDuplicate.title} (copie)`,
        isPinned: false,
        clicks: 0,
        createdAt: new Date().toISOString()
      };
      
      const index = prev.findIndex(link => link.id === id);
      const newLinks = [...prev];
      newLinks.splice(index + 1, 0, newLink);
      return newLinks.map((link, i) => ({ ...link, order: i }));
    });
  }, [setLinks]);

  // Réinitialise tous les liens
  const resetLinks = useCallback(() => {
    setLinks([]);
  }, [setLinks]);

  // Exporte les liens
  const exportLinks = useCallback(() => {
    return {
      links,
      exportedAt: new Date().toISOString()
    };
  }, [links]);

  // Importe des liens
  const importLinks = useCallback((data) => {
    if (!data || !Array.isArray(data.links)) {
      throw new Error('Données invalides');
    }
    
    setLinks(data.links.map(link => ({
      ...link,
      id: link.id || generateId(),
      updatedAt: new Date().toISOString()
    })));
  }, [setLinks]);

  // Liens triés : épinglés d'abord, puis par ordre
  const sortedLinks = useMemo(() => {
    return [...links].sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return (a.order || 0) - (b.order || 0);
    });
  }, [links]);

  // Statistiques des liens
  const stats = useMemo(() => {
    const totalClicks = links.reduce((sum, link) => sum + (link.clicks || 0), 0);
    const activeLinks = links.filter(link => link.isActive).length;
    const pinnedLinks = links.filter(link => link.isPinned).length;
    
    return {
      total: links.length,
      active: activeLinks,
      pinned: pinnedLinks,
      totalClicks,
      mostClicked: links.length > 0 
        ? links.reduce((max, link) => (link.clicks || 0) > (max.clicks || 0) ? link : max, links[0])
        : null
    };
  }, [links]);

  return {
    links,
    sortedLinks,
    stats,
    addLink,
    quickAddLink,
    updateLink,
    deleteLink,
    reorderLinks,
    moveUp,
    moveDown,
    incrementClicks,
    togglePin,
    toggleActive,
    duplicateLink,
    resetLinks,
    exportLinks,
    importLinks
  };
};
