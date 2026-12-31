import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { APP_CONFIG, STORAGE_KEYS } from '../config/app.config';
import { generateId } from '../utils/helpers';

/**
 * Hook pour gérer le profil utilisateur
 * Gère la lecture/écriture dans localStorage et fournit des méthodes de mise à jour
 * 
 * @returns {object} - { profile, updateProfile, updateTheme, updateLayout, updateSEO, resetProfile }
 */
export const useProfile = () => {
  const [profile, setProfile] = useLocalStorage(STORAGE_KEYS.PROFILE, {
    ...APP_CONFIG.defaultProfile,
    id: generateId(),
    createdAt: new Date().toISOString()
  });

  // Met à jour le profil avec de nouvelles valeurs
  const updateProfile = useCallback((updates) => {
    setProfile(prev => ({
      ...prev,
      ...updates,
      updatedAt: new Date().toISOString()
    }));
  }, [setProfile]);

  // Met à jour uniquement la configuration du thème
  const updateTheme = useCallback((themeConfig) => {
    setProfile(prev => ({
      ...prev,
      theme: { ...prev.theme, ...themeConfig },
      updatedAt: new Date().toISOString()
    }));
  }, [setProfile]);

  // Met à jour uniquement la configuration du layout
  const updateLayout = useCallback((layoutConfig) => {
    setProfile(prev => ({
      ...prev,
      layout: { ...prev.layout, ...layoutConfig },
      updatedAt: new Date().toISOString()
    }));
  }, [setProfile]);

  // Met à jour uniquement la configuration SEO
  const updateSEO = useCallback((seoConfig) => {
    setProfile(prev => ({
      ...prev,
      seo: { ...prev.seo, ...seoConfig },
      updatedAt: new Date().toISOString()
    }));
  }, [setProfile]);

  // Met à jour uniquement la liste des widgets actifs
  const updateWidgets = useCallback((widgetsConfig) => {
    setProfile(prev => ({
      ...prev,
      widgets: widgetsConfig,
      updatedAt: new Date().toISOString()
    }));
  }, [setProfile]);

  // Met à jour la config d'un widget spécifique
  const updateWidgetConfig = useCallback((widgetId, config) => {
    setProfile(prev => ({
      ...prev,
      widgetConfigs: {
        ...prev.widgetConfigs,
        [widgetId]: config
      },
      updatedAt: new Date().toISOString()
    }));
  }, [setProfile]);

  // Incrémente le compteur de vues
  const incrementViews = useCallback(() => {
    setProfile(prev => ({
      ...prev,
      views: (prev.views || 0) + 1
    }));
  }, [setProfile]);

  // Réinitialise le profil aux valeurs par défaut
  const resetProfile = useCallback(() => {
    setProfile({
      ...APP_CONFIG.defaultProfile,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  }, [setProfile]);

  // Exporte les données du profil
  const exportProfile = useCallback(() => {
    return {
      ...profile,
      exportedAt: new Date().toISOString()
    };
  }, [profile]);

  // Importe des données de profil
  const importProfile = useCallback((data) => {
    if (!data || typeof data !== 'object') {
      throw new Error('Données invalides');
    }
    
    setProfile({
      ...APP_CONFIG.defaultProfile,
      ...data,
      id: profile.id, // Conserver l'ID actuel
      updatedAt: new Date().toISOString()
    });
  }, [setProfile, profile.id]);

  return {
    profile,
    updateProfile,
    updateTheme,
    updateLayout,
    updateSEO,
    updateWidgets,
    updateWidgetConfig,
    incrementViews,
    resetProfile,
    exportProfile,
    importProfile
  };
};
