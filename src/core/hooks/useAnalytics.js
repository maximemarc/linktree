import { useCallback, useMemo } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { STORAGE_KEYS } from '../config/app.config';
import { generateId } from '../utils/helpers';

/**
 * Hook pour gérer les analytics
 * Tracke les vues et les clics avec persistance localStorage
 * 
 * @returns {object} - Données et méthodes analytics
 */
export const useAnalytics = () => {
  const [analytics, setAnalytics] = useLocalStorage(STORAGE_KEYS.ANALYTICS, {
    views: [],
    clicks: [],
    devices: {},
    sources: {},
    browsers: {},
    countries: {},
    dailyStats: {}
  });

  // Enregistre une vue de page
  const trackView = useCallback((page = '/') => {
    const view = {
      id: generateId(),
      page,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      language: navigator.language,
      screenResolution: `${window.screen.width}x${window.screen.height}`,
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      referrer: document.referrer || 'direct'
    };

    setAnalytics(prev => {
      const date = new Date().toISOString().split('T')[0];
      const newDailyStats = { ...prev.dailyStats };
      newDailyStats[date] = {
        views: (newDailyStats[date]?.views || 0) + 1,
        clicks: newDailyStats[date]?.clicks || 0
      };

      return {
        ...prev,
        views: [...prev.views.slice(-999), view], // Garde les 1000 dernières vues
        dailyStats: newDailyStats
      };
    });
  }, [setAnalytics]);

  // Enregistre un clic sur un lien
  const trackClick = useCallback((linkId, linkTitle, linkUrl) => {
    const click = {
      id: generateId(),
      linkId,
      linkTitle,
      linkUrl,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent
    };

    setAnalytics(prev => {
      const date = new Date().toISOString().split('T')[0];
      const newDailyStats = { ...prev.dailyStats };
      newDailyStats[date] = {
        views: newDailyStats[date]?.views || 0,
        clicks: (newDailyStats[date]?.clicks || 0) + 1
      };

      return {
        ...prev,
        clicks: [...prev.clicks.slice(-999), click],
        dailyStats: newDailyStats
      };
    });
  }, [setAnalytics]);

  // Récupère les statistiques globales
  const getGlobalStats = useCallback(() => {
    const totalViews = analytics.views.length;
    const totalClicks = analytics.clicks.length;
    const ctr = totalViews > 0 ? (totalClicks / totalViews) * 100 : 0;

    // Vues des 7 derniers jours
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    }).reverse();

    const viewsByDay = last7Days.map(date => ({
      date,
      views: analytics.dailyStats[date]?.views || 0,
      clicks: analytics.dailyStats[date]?.clicks || 0
    }));

    return {
      totalViews,
      totalClicks,
      ctr: ctr.toFixed(2),
      viewsByDay
    };
  }, [analytics]);

  // Récupère les statistiques par lien
  const getLinksStats = useCallback(() => {
    const linkStats = {};
    
    analytics.clicks.forEach(click => {
      if (!linkStats[click.linkId]) {
        linkStats[click.linkId] = {
          id: click.linkId,
          title: click.linkTitle,
          url: click.linkUrl,
          clicks: 0
        };
      }
      linkStats[click.linkId].clicks++;
    });

    return Object.values(linkStats).sort((a, b) => b.clicks - a.clicks);
  }, [analytics.clicks]);

  // Récupère les statistiques des 30 derniers jours
  const getMonthlyStats = useCallback(() => {
    const last30Days = Array.from({ length: 30 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    }).reverse();

    return last30Days.map(date => ({
      date,
      views: analytics.dailyStats[date]?.views || 0,
      clicks: analytics.dailyStats[date]?.clicks || 0
    }));
  }, [analytics.dailyStats]);

  // Exporte toutes les données analytics
  const exportAnalytics = useCallback(() => {
    return {
      ...analytics,
      exportedAt: new Date().toISOString()
    };
  }, [analytics]);

  // Réinitialise les analytics
  const resetAnalytics = useCallback(() => {
    setAnalytics({
      views: [],
      clicks: [],
      devices: {},
      sources: {},
      browsers: {},
      countries: {},
      dailyStats: {}
    });
  }, [setAnalytics]);

  // Stats mémoïsées
  const stats = useMemo(() => getGlobalStats(), [getGlobalStats]);
  const linkStats = useMemo(() => getLinksStats(), [getLinksStats]);
  const monthlyStats = useMemo(() => getMonthlyStats(), [getMonthlyStats]);

  return {
    analytics,
    stats,
    linkStats,
    monthlyStats,
    trackView,
    trackClick,
    getGlobalStats,
    getLinksStats,
    getMonthlyStats,
    exportAnalytics,
    resetAnalytics
  };
};
