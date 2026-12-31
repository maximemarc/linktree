import { useCallback, useMemo } from 'react';
import { useLocalStorage } from './useLocalStorage';

const ANALYTICS_KEY = 'linktree_advanced_analytics_v1';

/**
 * Parse le User Agent pour obtenir les informations du device
 */
const parseUserAgent = (userAgent) => {
  const ua = userAgent.toLowerCase();
  
  // Détection du device
  let device = 'desktop';
  if (/mobile|android|iphone|ipad|ipod/.test(ua)) {
    device = 'mobile';
  } else if (/tablet|ipad/.test(ua)) {
    device = 'tablet';
  }
  
  // Détection du système d'exploitation
  let os = 'unknown';
  if (/windows/.test(ua)) os = 'Windows';
  else if (/macintosh|mac os/.test(ua)) os = 'macOS';
  else if (/linux/.test(ua)) os = 'Linux';
  else if (/android/.test(ua)) os = 'Android';
  else if (/ios|iphone|ipad/.test(ua)) os = 'iOS';
  
  // Détection du navigateur
  let browser = 'unknown';
  if (/chrome/.test(ua) && !/edg/.test(ua)) browser = 'Chrome';
  else if (/safari/.test(ua) && !/chrome/.test(ua)) browser = 'Safari';
  else if (/firefox/.test(ua)) browser = 'Firefox';
  else if (/edg/.test(ua)) browser = 'Edge';
  else if (/opera|opr/.test(ua)) browser = 'Opera';
  
  return { device, os, browser };
};

/**
 * Déduit la région/pays à partir du fuseau horaire
 */
const timezoneToLocation = (timezone) => {
  if (!timezone) return 'Inconnu';
  const map = {
    'Europe/Paris': 'France', 'Europe/London': 'Royaume-Uni', 'Europe/Berlin': 'Allemagne',
    'Europe/Madrid': 'Espagne', 'Europe/Rome': 'Italie', 'Europe/Brussels': 'Belgique',
    'Europe/Zurich': 'Suisse', 'Europe/Amsterdam': 'Pays-Bas', 'Europe/Lisbon': 'Portugal',
    'Europe/Vienna': 'Autriche', 'Europe/Warsaw': 'Pologne', 'Europe/Prague': 'Tchéquie',
    'Europe/Stockholm': 'Suède', 'Europe/Oslo': 'Norvège', 'Europe/Copenhagen': 'Danemark',
    'Europe/Helsinki': 'Finlande', 'Europe/Dublin': 'Irlande', 'Europe/Bucharest': 'Roumanie',
    'Europe/Athens': 'Grèce', 'Europe/Istanbul': 'Turquie', 'Europe/Moscow': 'Russie',
    'America/New_York': 'États-Unis (Est)', 'America/Chicago': 'États-Unis (Centre)',
    'America/Denver': 'États-Unis (Montagne)', 'America/Los_Angeles': 'États-Unis (Ouest)',
    'America/Toronto': 'Canada (Est)', 'America/Vancouver': 'Canada (Ouest)',
    'America/Mexico_City': 'Mexique', 'America/Sao_Paulo': 'Brésil',
    'America/Argentina/Buenos_Aires': 'Argentine', 'America/Bogota': 'Colombie',
    'Asia/Tokyo': 'Japon', 'Asia/Shanghai': 'Chine', 'Asia/Seoul': 'Corée du Sud',
    'Asia/Kolkata': 'Inde', 'Asia/Dubai': 'Émirats arabes unis', 'Asia/Singapore': 'Singapour',
    'Asia/Hong_Kong': 'Hong Kong', 'Asia/Bangkok': 'Thaïlande',
    'Australia/Sydney': 'Australie (Est)', 'Australia/Perth': 'Australie (Ouest)',
    'Pacific/Auckland': 'Nouvelle-Zélande',
    'Africa/Casablanca': 'Maroc', 'Africa/Tunis': 'Tunisie', 'Africa/Algiers': 'Algérie',
    'Africa/Cairo': 'Égypte', 'Africa/Lagos': 'Nigeria', 'Africa/Johannesburg': 'Afrique du Sud',
    'Africa/Dakar': 'Sénégal', 'Africa/Abidjan': 'Côte d\'Ivoire',
  };
  if (map[timezone]) return map[timezone];
  // Fallback: use continent from timezone string
  const parts = timezone.split('/');
  if (parts.length >= 2) return parts[1].replace(/_/g, ' ');
  return timezone;
};

/**
 * Parse le referrer pour obtenir la source
 */
const parseReferrer = (referrer) => {
  if (!referrer || referrer === 'direct') {
    return { source: 'direct', medium: 'none', name: 'Accès Direct' };
  }
  
  try {
    const url = new URL(referrer);
    const hostname = url.hostname.toLowerCase();
    
    // Sources sociales
    if (hostname.includes('facebook') || hostname.includes('fb.')) {
      return { source: 'social', medium: 'social', name: 'Facebook' };
    }
    if (hostname.includes('twitter') || hostname.includes('x.com')) {
      return { source: 'social', medium: 'social', name: 'Twitter/X' };
    }
    if (hostname.includes('instagram')) {
      return { source: 'social', medium: 'social', name: 'Instagram' };
    }
    if (hostname.includes('linkedin')) {
      return { source: 'social', medium: 'social', name: 'LinkedIn' };
    }
    if (hostname.includes('tiktok')) {
      return { source: 'social', medium: 'social', name: 'TikTok' };
    }
    if (hostname.includes('youtube')) {
      return { source: 'social', medium: 'social', name: 'YouTube' };
    }
    if (hostname.includes('pinterest')) {
      return { source: 'social', medium: 'social', name: 'Pinterest' };
    }
    
    // Moteurs de recherche
    if (hostname.includes('google')) {
      return { source: 'search', medium: 'organic', name: 'Google' };
    }
    if (hostname.includes('bing')) {
      return { source: 'search', medium: 'organic', name: 'Bing' };
    }
    if (hostname.includes('yahoo')) {
      return { source: 'search', medium: 'organic', name: 'Yahoo' };
    }
    if (hostname.includes('duckduckgo')) {
      return { source: 'search', medium: 'organic', name: 'DuckDuckGo' };
    }
    
    // Email
    if (hostname.includes('mail') || hostname.includes('outlook') || hostname.includes('gmail')) {
      return { source: 'email', medium: 'email', name: 'Email' };
    }
    
    // Autres
    return { source: 'referral', medium: 'referral', name: hostname.replace(/^www\./, '') };
    
  } catch (e) {
    return { source: 'referral', medium: 'referral', name: 'Autre' };
  }
};

/**
 * Hook pour les analytics avancés
 * Collecte et analyse les données détaillées des visiteurs
 */
export const useAdvancedAnalytics = () => {
  const [analytics, setAnalytics] = useLocalStorage(ANALYTICS_KEY, {
    sessions: [],
    pageViews: [],
    events: [],
    referrers: {},
    devices: { desktop: 0, mobile: 0, tablet: 0 },
    browsers: {},
    operatingSystems: {},
    countries: {},
    locations: {},
    languages: {},
    screenResolutions: {},
    hourlyDistribution: Array(24).fill(0),
    dailyStats: {},
    linkClicks: {},
    utmCampaigns: {}
  });

  /**
   * Enregistre une nouvelle session/visite
   */
  const trackSession = useCallback((metadata = {}) => {
    const session = {
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      referrer: document.referrer || 'direct',
      language: navigator.language,
      screenResolution: `${window.screen.width}x${window.screen.height}`,
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      ...metadata
    };

    const { device, os, browser } = parseUserAgent(session.userAgent);
    const referrerInfo = parseReferrer(session.referrer);
    const location = timezoneToLocation(session.timezone);
    const lang = (session.language || 'unknown').split('-')[0]; // 'fr-FR' → 'fr'
    const screen = session.screenResolution || 'unknown';

    setAnalytics(prev => {
      const date = new Date().toISOString().split('T')[0];
      const hour = new Date().getHours();

      // Mise à jour des stats quotidiennes
      const newDailyStats = { ...prev.dailyStats };
      newDailyStats[date] = {
        sessions: (newDailyStats[date]?.sessions || 0) + 1,
        pageViews: newDailyStats[date]?.pageViews || 0,
        clicks: newDailyStats[date]?.clicks || 0
      };

      return {
        ...prev,
        sessions: [...prev.sessions.slice(-1999), session],
        devices: {
          ...prev.devices,
          [device]: (prev.devices[device] || 0) + 1
        },
        operatingSystems: {
          ...prev.operatingSystems,
          [os]: (prev.operatingSystems[os] || 0) + 1
        },
        browsers: {
          ...prev.browsers,
          [browser]: (prev.browsers[browser] || 0) + 1
        },
        referrers: {
          ...prev.referrers,
          [referrerInfo.name]: (prev.referrers[referrerInfo.name] || 0) + 1
        },
        locations: {
          ...(prev.locations || {}),
          [location]: ((prev.locations || {})[location] || 0) + 1
        },
        languages: {
          ...(prev.languages || {}),
          [lang]: ((prev.languages || {})[lang] || 0) + 1
        },
        screenResolutions: {
          ...(prev.screenResolutions || {}),
          [screen]: ((prev.screenResolutions || {})[screen] || 0) + 1
        },
        hourlyDistribution: prev.hourlyDistribution.map((count, idx) =>
          idx === hour ? count + 1 : count
        ),
        dailyStats: newDailyStats
      };
    });

    return session.id;
  }, [setAnalytics]);

  /**
   * Enregistre une page vue
   */
  const trackPageView = useCallback((page = '/', sessionId = null) => {
    const pageView = {
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      page,
      timestamp: new Date().toISOString(),
      sessionId
    };

    setAnalytics(prev => {
      const date = new Date().toISOString().split('T')[0];
      const newDailyStats = { ...prev.dailyStats };
      newDailyStats[date] = {
        ...newDailyStats[date],
        pageViews: (newDailyStats[date]?.pageViews || 0) + 1
      };

      return {
        ...prev,
        pageViews: [...prev.pageViews.slice(-2999), pageView],
        dailyStats: newDailyStats
      };
    });
  }, [setAnalytics]);

  /**
   * Enregistre un clic sur un lien
   */
  const trackLinkClick = useCallback((linkId, linkTitle, linkUrl, sessionId = null) => {
    const click = {
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      linkId,
      linkTitle,
      linkUrl,
      timestamp: new Date().toISOString(),
      sessionId
    };

    setAnalytics(prev => {
      const date = new Date().toISOString().split('T')[0];
      const newDailyStats = { ...prev.dailyStats };
      newDailyStats[date] = {
        ...newDailyStats[date],
        clicks: (newDailyStats[date]?.clicks || 0) + 1
      };

      const newLinkClicks = { ...prev.linkClicks };
      if (!newLinkClicks[linkId]) {
        newLinkClicks[linkId] = { id: linkId, title: linkTitle, url: linkUrl, clicks: 0 };
      }
      newLinkClicks[linkId].clicks += 1;

      return {
        ...prev,
        events: [...prev.events.slice(-1999), { type: 'click', ...click }],
        linkClicks: newLinkClicks,
        dailyStats: newDailyStats
      };
    });
  }, [setAnalytics]);

  /**
   * Enregistre un événement personnalisé
   */
  const trackEvent = useCallback((eventName, eventData = {}) => {
    const event = {
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'custom',
      name: eventName,
      data: eventData,
      timestamp: new Date().toISOString()
    };

    setAnalytics(prev => ({
      ...prev,
      events: [...prev.events.slice(-1999), event]
    }));
  }, [setAnalytics]);

  /**
   * Récupère les statistiques des sources de trafic
   */
  const getTrafficSources = useCallback(() => {
    const total = Object.values(analytics.referrers).reduce((a, b) => a + b, 0) || 1;
    
    return Object.entries(analytics.referrers)
      .map(([name, count]) => ({
        name,
        count,
        percentage: ((count / total) * 100).toFixed(1)
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [analytics.referrers]);

  /**
   * Récupère les statistiques des appareils
   */
  const getDeviceStats = useCallback(() => {
    const total = Object.values(analytics.devices).reduce((a, b) => a + b, 0) || 1;
    
    return Object.entries(analytics.devices)
      .map(([type, count]) => ({
        type,
        count,
        percentage: ((count / total) * 100).toFixed(1)
      }))
      .sort((a, b) => b.count - a.count);
  }, [analytics.devices]);

  /**
   * Récupère les statistiques des navigateurs
   */
  const getBrowserStats = useCallback(() => {
    const total = Object.values(analytics.browsers).reduce((a, b) => a + b, 0) || 1;
    
    return Object.entries(analytics.browsers)
      .map(([name, count]) => ({
        name,
        count,
        percentage: ((count / total) * 100).toFixed(1)
      }))
      .sort((a, b) => b.count - a.count);
  }, [analytics.browsers]);

  /**
   * Récupère les statistiques des OS
   */
  const getOSStats = useCallback(() => {
    const total = Object.values(analytics.operatingSystems).reduce((a, b) => a + b, 0) || 1;
    
    return Object.entries(analytics.operatingSystems)
      .map(([name, count]) => ({
        name,
        count,
        percentage: ((count / total) * 100).toFixed(1)
      }))
      .sort((a, b) => b.count - a.count);
  }, [analytics.operatingSystems]);

  /**
   * Récupère les statistiques de localisation (fuseau horaire → pays)
   */
  const getLocationStats = useCallback(() => {
    const data = analytics.locations || {};
    const total = Object.values(data).reduce((a, b) => a + b, 0) || 1;

    return Object.entries(data)
      .map(([name, count]) => ({
        name,
        count,
        percentage: ((count / total) * 100).toFixed(1)
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15);
  }, [analytics.locations]);

  /**
   * Récupère les statistiques de langue
   */
  const getLanguageStats = useCallback(() => {
    const data = analytics.languages || {};
    const total = Object.values(data).reduce((a, b) => a + b, 0) || 1;
    const langNames = {
      fr: 'Français', en: 'English', es: 'Español', de: 'Deutsch',
      it: 'Italiano', pt: 'Português', nl: 'Nederlands', ja: '日本語',
      zh: '中文', ko: '한국어', ar: 'العربية', ru: 'Русский',
      pl: 'Polski', tr: 'Türkçe', sv: 'Svenska',
    };

    return Object.entries(data)
      .map(([code, count]) => ({
        code,
        name: langNames[code] || code.toUpperCase(),
        count,
        percentage: ((count / total) * 100).toFixed(1)
      }))
      .sort((a, b) => b.count - a.count);
  }, [analytics.languages]);

  /**
   * Récupère les statistiques de résolution d'écran
   */
  const getScreenStats = useCallback(() => {
    const data = analytics.screenResolutions || {};
    const total = Object.values(data).reduce((a, b) => a + b, 0) || 1;

    return Object.entries(data)
      .map(([resolution, count]) => ({
        resolution,
        count,
        percentage: ((count / total) * 100).toFixed(1)
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [analytics.screenResolutions]);

  /**
   * Récupère la distribution horaire
   */
  const getHourlyDistribution = useCallback(() => {
    return analytics.hourlyDistribution.map((count, hour) => ({
      hour: `${hour.toString().padStart(2, '0')}h`,
      hourNum: hour,
      count
    }));
  }, [analytics.hourlyDistribution]);

  /**
   * Récupère les stats sur une période
   */
  const getTimeRangeStats = useCallback((days = 7) => {
    const dates = Array.from({ length: days }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    }).reverse();

    return dates.map(date => ({
      date,
      displayDate: new Date(date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' }),
      sessions: analytics.dailyStats[date]?.sessions || 0,
      pageViews: analytics.dailyStats[date]?.pageViews || 0,
      clicks: analytics.dailyStats[date]?.clicks || 0
    }));
  }, [analytics.dailyStats]);

  /**
   * Récupère les meilleurs liens
   */
  const getTopLinks = useCallback((limit = 5) => {
    return Object.values(analytics.linkClicks)
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, limit);
  }, [analytics.linkClicks]);

  /**
   * Calcule le taux de conversion (clics / sessions)
   */
  const getConversionRate = useCallback(() => {
    const totalSessions = analytics.sessions.length;
    const totalClicks = Object.values(analytics.linkClicks).reduce((sum, link) => sum + link.clicks, 0);
    
    return totalSessions > 0 ? ((totalClicks / totalSessions) * 100).toFixed(2) : 0;
  }, [analytics.sessions, analytics.linkClicks]);

  /**
   * Exporte les données au format CSV
   */
  const exportToCSV = useCallback(() => {
    const headers = ['Date', 'Sessions', 'Page Views', 'Clicks'];
    const rows = Object.entries(analytics.dailyStats).map(([date, stats]) => [
      date,
      stats.sessions || 0,
      stats.pageViews || 0,
      stats.clicks || 0
    ]);
    
    return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  }, [analytics.dailyStats]);

  /**
   * Exporte toutes les données
   */
  const exportAll = useCallback(() => {
    return {
      ...analytics,
      exportedAt: new Date().toISOString(),
      summary: {
        totalSessions: analytics.sessions.length,
        totalPageViews: analytics.pageViews.length,
        totalEvents: analytics.events.length,
        totalClicks: Object.values(analytics.linkClicks).reduce((sum, l) => sum + l.clicks, 0),
        conversionRate: getConversionRate()
      }
    };
  }, [analytics, getConversionRate]);

  /**
   * Réinitialise toutes les données
   */
  const resetAll = useCallback(() => {
    setAnalytics({
      sessions: [],
      pageViews: [],
      events: [],
      referrers: {},
      devices: { desktop: 0, mobile: 0, tablet: 0 },
      browsers: {},
      operatingSystems: {},
      countries: {},
      locations: {},
      languages: {},
      screenResolutions: {},
      hourlyDistribution: Array(24).fill(0),
      dailyStats: {},
      linkClicks: {},
      utmCampaigns: {}
    });
  }, [setAnalytics]);

  // Données mémoïsées
  const trafficSources = useMemo(() => getTrafficSources(), [getTrafficSources]);
  const deviceStats = useMemo(() => getDeviceStats(), [getDeviceStats]);
  const browserStats = useMemo(() => getBrowserStats(), [getBrowserStats]);
  const osStats = useMemo(() => getOSStats(), [getOSStats]);
  const locationStats = useMemo(() => getLocationStats(), [getLocationStats]);
  const languageStats = useMemo(() => getLanguageStats(), [getLanguageStats]);
  const screenStats = useMemo(() => getScreenStats(), [getScreenStats]);
  const hourlyDistribution = useMemo(() => getHourlyDistribution(), [getHourlyDistribution]);
  const topLinks = useMemo(() => getTopLinks(), [getTopLinks]);
  const conversionRate = useMemo(() => getConversionRate(), [getConversionRate]);

  return {
    // Données brutes
    analytics,
    
    // Stats calculées
    trafficSources,
    deviceStats,
    browserStats,
    osStats,
    locationStats,
    languageStats,
    screenStats,
    hourlyDistribution,
    topLinks,
    conversionRate,
    
    // Méthodes de tracking
    trackSession,
    trackPageView,
    trackLinkClick,
    trackEvent,
    
    // Méthodes d'analyse
    getTimeRangeStats,
    getTrafficSources,
    getDeviceStats,
    getBrowserStats,
    getOSStats,
    getLocationStats,
    getLanguageStats,
    getScreenStats,
    getHourlyDistribution,
    getTopLinks,
    getConversionRate,
    
    // Export
    exportToCSV,
    exportAll,
    resetAll
  };
};
