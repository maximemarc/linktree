import { useEffect, useCallback, useRef } from 'react';

/**
 * Composant invisible qui collecte les clicks pour le heatmap
 * À placer sur la page publique
 */
export const HeatmapCollector = ({ enabled = true }) => {
  const clicksRef = useRef([]);
  const flushTimeoutRef = useRef(null);

  /**
   * Sauvegarde les clicks dans localStorage
   */
  const saveClicks = useCallback(() => {
    if (clicksRef.current.length === 0) return;

    const storageKey = 'analytics_heatmap_clicks';
    const existing = JSON.parse(localStorage.getItem(storageKey) || '[]');
    
    // Garder seulement les 30 derniers jours
    const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
    const filtered = existing.filter(c => c.timestamp > thirtyDaysAgo);
    
    // Ajouter les nouveaux clicks
    const combined = [...filtered, ...clicksRef.current];
    
    // Limiter à 1000 clicks pour éviter de surcharger
    const trimmed = combined.slice(-1000);
    
    localStorage.setItem(storageKey, JSON.stringify(trimmed));
    clicksRef.current = [];
  }, []);

  /**
   * Flush périodique des clicks
   */
  useEffect(() => {
    if (!enabled) return;

    flushTimeoutRef.current = setInterval(saveClicks, 5000); // Sauvegarde toutes les 5s

    return () => {
      clearInterval(flushTimeoutRef.current);
      saveClicks(); // Sauvegarder au démontage
    };
  }, [enabled, saveClicks]);

  /**
   * Collecte des clicks
   */
  useEffect(() => {
    if (!enabled) return;

    const handleClick = (e) => {
      // Ignorer les clicks sur l'admin ou les éléments interactifs de debug
      if (e.target.closest('.admin-panel') || 
          e.target.closest('.heatmap-overlay') ||
          e.target.closest('button[aria-label="Toggle heatmap"]')) {
        return;
      }

      const click = {
        x: (e.clientX / window.innerWidth) * 100, // Pourcentage pour responsive
        y: (e.clientY / window.innerHeight) * 100,
        timestamp: Date.now(),
        element: e.target.tagName,
        elementClass: e.target.className,
        path: e.composedPath().map(el => el.tagName).filter(Boolean).slice(0, 5),
      };

      clicksRef.current.push(click);

      // Flush immédiat si on atteint 10 clicks
      if (clicksRef.current.length >= 10) {
        saveClicks();
      }
    };

    document.addEventListener('click', handleClick, true);

    return () => {
      document.removeEventListener('click', handleClick, true);
    };
  }, [enabled, saveClicks]);

  // Ce composant ne rend rien
  return null;
};

/**
 * Hook pour récupérer les données heatmap
 */
export const useHeatmapData = (days = 7) => {
  const getHeatmapData = useCallback(() => {
    const storageKey = 'analytics_heatmap_clicks';
    const allClicks = JSON.parse(localStorage.getItem(storageKey) || '[]');
    
    const cutoff = Date.now() - (days * 24 * 60 * 60 * 1000);
    const filtered = allClicks.filter(c => c.timestamp > cutoff);
    
    // Grouper par position (grille 5x5%)
    const grid = {};
    filtered.forEach(click => {
      const gridX = Math.round(click.x / 5) * 5;
      const gridY = Math.round(click.y / 5) * 5;
      const key = `${gridX}-${gridY}`;
      
      if (!grid[key]) {
        grid[key] = {
          x: gridX,
          y: gridY,
          count: 0,
          timestamps: [],
        };
      }
      grid[key].count++;
      grid[key].timestamps.push(click.timestamp);
    });
    
    // Convertir en array et calculer l'intensité
    const maxCount = Math.max(...Object.values(grid).map(g => g.count), 1);
    
    return Object.values(grid).map(point => ({
      ...point,
      intensity: point.count / maxCount,
    })).sort((a, b) => b.count - a.count);
  }, [days]);

  const getStats = useCallback(() => {
    const data = getHeatmapData();
    const totalClicks = data.reduce((sum, p) => sum + p.count, 0);
    
    // Zones chaudes (top 10%)
    const sortedByCount = [...data].sort((a, b) => b.count - a.count);
    const hotZones = sortedByCount.slice(0, Math.ceil(data.length * 0.1));
    
    // Trouver la zone la plus cliquée
    const hottestZone = sortedByCount[0];
    
    return {
      totalClicks,
      uniqueZones: data.length,
      hotZones: hotZones.length,
      hottestZone: hottestZone ? {
        ...hottestZone,
        position: hottestZone.y < 50 ? 'haut' : 'bas',
        side: hottestZone.x < 50 ? 'gauche' : 'droite',
      } : null,
      averagePerZone: Math.round(totalClicks / (data.length || 1)),
    };
  }, [getHeatmapData]);

  const clearHeatmapData = useCallback(() => {
    localStorage.removeItem('analytics_heatmap_clicks');
  }, []);

  return {
    getHeatmapData,
    getStats,
    clearHeatmapData,
  };
};
