import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { useProfile } from '../hooks/useProfile';
import { APP_CONFIG } from '../config/app.config';

/**
 * Context pour la gestion du thème
 * 
 * SUR LES PAGES ADMIN: Thème fixe (midnight) - JAMAIS de thème personnalisé
 * SUR LA PAGE PUBLIQUE: Thème personnalisé de l'utilisateur
 * 
 * LA PREVIEW n'affecte que l'iframe, pas la page parente
 */
const ThemeContext = createContext(null);

// Thème admin fixe (ne change jamais)
const ADMIN_THEME = {
  primary: '#8A70FF',
  secondary: '#FF8DC6',
  accent: '#CEFF5D',
  background: '#111111',
  surface: 'rgba(255,255,255,0.05)',
  text: '#FFFFFF',
  textMuted: '#9CA3AF'
};

// Pages qui utilisent le thème admin
const ADMIN_PATHS = ['/admin', '/login', '/register', '/demo'];

/**
 * Applique un thème aux variables CSS
 */
const applyTheme = (colors, backgroundType = 'particles') => {
  const root = document.documentElement;
  root.style.setProperty('--color-primary', colors.primary);
  root.style.setProperty('--color-secondary', colors.secondary);
  root.style.setProperty('--color-accent', colors.accent);
  root.style.setProperty('--color-background', colors.background);
  root.style.setProperty('--color-surface', colors.surface);
  root.style.setProperty('--color-text', colors.text);
  root.style.setProperty('--color-text-muted', colors.textMuted);

  document.body.style.background = colors.background;
  document.body.dataset.backgroundType = backgroundType;
};

/**
 * Réinitialise au thème admin
 */
const resetToAdminTheme = () => {
  applyTheme(ADMIN_THEME, 'particles');
};

export const ThemeProvider = ({ children }) => {
  const location = useLocation();
  const { profile, updateTheme } = useProfile();
  const [isReady, setIsReady] = useState(false);
  const [showPreview, setShowPreview] = useState(false); // Juste pour l'UI, n'affecte pas le thème

  // Détecte si on est sur une page admin
  const isAdminPath = useCallback(() => {
    const path = location.pathname;
    return ADMIN_PATHS.some(adminPath => path.startsWith(adminPath));
  }, [location.pathname]);

  /**
   * Applique le thème public (uniquement pour la page publique)
   */
  const applyPublicTheme = useCallback(() => {
    if (!profile.theme) {
      resetToAdminTheme();
      return;
    }

    const { preset, customColors, backgroundType } = profile.theme;
    const themeConfig = APP_CONFIG.themes[preset] || APP_CONFIG.themes.midnight;
    const colors = preset === 'custom' && customColors ? customColors : themeConfig.colors;

    applyTheme(colors, backgroundType || 'particles');
  }, [profile.theme]);

  /**
   * Applique le thème admin (fixe)
   */
  const applyAdminTheme = useCallback(() => {
    resetToAdminTheme();
  }, []);

  /**
   * Active la preview (uniquement pour afficher l'iframe)
   * NE CHANGE PAS le thème de la page admin
   */
  const enableThemePreview = useCallback(() => {
    setShowPreview(true);
  }, []);

  /**
   * Désactive la preview
   */
  const disableThemePreview = useCallback(() => {
    setShowPreview(false);
  }, []);

  // Applique le thème selon la route - SEULEMENT au chargement ou changement de route
  useEffect(() => {
    if (isAdminPath()) {
      // Sur admin: TOUJOURS thème admin, jamais de preview
      applyAdminTheme();
    } else {
      // Page publique: thème personnalisé
      applyPublicTheme();
    }
    setIsReady(true);
  }, [location.pathname, isAdminPath, applyPublicTheme, applyAdminTheme]);

  // Détecte la préférence système pour le thème
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e) => {
      if (profile.theme?.preset === 'system') {
        updateTheme({ 
          systemIsDark: e.matches 
        });
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [profile.theme?.preset, updateTheme]);

  // Détecte la préférence pour les animations réduites
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e) => {
      document.body.dataset.reduceMotion = e.matches ? 'true' : 'false';
    };

    document.body.dataset.reduceMotion = mediaQuery.matches ? 'true' : 'false';

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const value = {
    theme: profile.theme,
    isReady,
    showPreview,       // Juste pour l'UI (afficher/masquer l'iframe)
    enableThemePreview,
    disableThemePreview,
    updateTheme,
    availableThemes: APP_CONFIG.themes,
    backgroundTypes: APP_CONFIG.backgroundTypes
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

/**
 * Hook pour utiliser le contexte thème
 */
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
