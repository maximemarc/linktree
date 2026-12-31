import { useCallback, useMemo } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { STORAGE_KEYS } from '../config/app.config';

/**
 * Hook pour gérer les données d'un utilisateur spécifique (profil, liens, analytics)
 * Permet de charger les données d'un utilisateur via son linkSlug
 */
export const useUserData = (linkSlug = null) => {
  // Stockage des données utilisateurs (simule une base de données)
  const [usersData, setUsersData] = useLocalStorage(STORAGE_KEYS.USERS_DATA, {});

  // Récupère les données d'un utilisateur spécifique
  const getUserData = useCallback((slug) => {
    const targetSlug = slug || linkSlug;
    if (!targetSlug) return null;
    
    return usersData[targetSlug] || {
      profile: null,
      links: [],
      analytics: { views: 0, clicks: {} }
    };
  }, [usersData, linkSlug]);

  // Récupère le profil d'un utilisateur
  const getUserProfile = useCallback((slug) => {
    const data = getUserData(slug);
    return data?.profile || null;
  }, [getUserData]);

  // Récupère les liens d'un utilisateur
  const getUserLinks = useCallback((slug) => {
    const data = getUserData(slug);
    return data?.links || [];
  }, [getUserData]);

  // Sauvegarde les données de l'utilisateur courant
  const saveUserData = useCallback((slug, data) => {
    const targetSlug = slug || linkSlug;
    if (!targetSlug) return;

    setUsersData(prev => ({
      ...prev,
      [targetSlug]: {
        ...prev[targetSlug],
        ...data,
        updatedAt: new Date().toISOString()
      }
    }));
  }, [linkSlug, setUsersData]);

  // Met à jour le profil
  const updateUserProfile = useCallback((slug, profileData) => {
    const targetSlug = slug || linkSlug;
    if (!targetSlug) return;

    setUsersData(prev => {
      const currentProfile = prev[targetSlug]?.profile || {};
      return {
        ...prev,
        [targetSlug]: {
          ...prev[targetSlug],
          profile: {
            ...currentProfile,
            ...profileData,
            // Fusionner le thème spécifiquement pour ne pas perdre de données
            theme: profileData.theme ? {
              ...currentProfile.theme,
              ...profileData.theme
            } : currentProfile.theme
          },
          updatedAt: new Date().toISOString()
        }
      };
    });
  }, [linkSlug, setUsersData]);

  // Met à jour les liens
  const updateUserLinks = useCallback((slug, linksData) => {
    const targetSlug = slug || linkSlug;
    if (!targetSlug) return;

    setUsersData(prev => ({
      ...prev,
      [targetSlug]: {
        ...prev[targetSlug],
        links: linksData,
        updatedAt: new Date().toISOString()
      }
    }));
  }, [linkSlug, setUsersData]);

  // Incrémente les vues
  const incrementUserViews = useCallback((slug) => {
    const targetSlug = slug || linkSlug;
    if (!targetSlug) return;

    setUsersData(prev => ({
      ...prev,
      [targetSlug]: {
        ...prev[targetSlug],
        analytics: {
          ...prev[targetSlug]?.analytics,
          views: (prev[targetSlug]?.analytics?.views || 0) + 1
        }
      }
    }));
  }, [linkSlug, setUsersData]);

  // Vérifie si un utilisateur existe
  const userExists = useCallback((slug) => {
    const targetSlug = slug || linkSlug;
    if (!targetSlug) return false;
    return !!usersData[targetSlug]?.profile;
  }, [usersData, linkSlug]);

  // Données mémorisées pour l'utilisateur courant
  const currentUserData = useMemo(() => {
    if (!linkSlug) return null;
    return getUserData(linkSlug);
  }, [linkSlug, getUserData]);

  return {
    // Données
    usersData,
    currentUserData,
    userProfile: currentUserData?.profile,
    userLinks: currentUserData?.links || [],
    userAnalytics: currentUserData?.analytics || { views: 0, clicks: {} },
    
    // Actions
    getUserData,
    getUserProfile,
    getUserLinks,
    saveUserData,
    updateUserProfile,
    updateUserLinks,
    incrementUserViews,
    userExists,
  };
};
