/**
 * Configuration globale de l'application
 * Remplace les données en dur de links.js
 */

export const APP_CONFIG = {
  // Informations par défaut du profil
  defaultProfile: {
    username: 'monprofil',
    displayName: 'Mon Profil',
    bio: 'Bienvenue sur ma page de liens !',
    avatar: null,
    banner: null,
    theme: {
      preset: 'midnight',
      customColors: {
        primary: '#8A70FF',
        secondary: '#FF8DC6',
        accent: '#CEFF5D',
        background: '#111111',
        surface: 'rgba(255,255,255,0.05)',
        text: '#FFFFFF',
        textMuted: '#9CA3AF'
      },
      backgroundType: 'particles',
      backgroundValue: null
    },
    layout: {
      type: 'list',
      widgetLayout: 'list',
      buttonStyle: 'rounded',
      buttonSize: 'lg',
      showStats: false,
      animations: true
    },
    seo: {
      title: 'Mon MediaLink',
      description: 'Retrouvez tous mes liens importants ici !',
      image: null,
      favicon: null
    },
    views: 0,
    widgets: [],
    createdAt: null,
    updatedAt: null
  },

  // Thèmes disponibles
  themes: {
    midnight: {
      name: 'Midnight',
      description: 'Thème sombre avec accents néon',
      colors: {
        primary: '#8A70FF',
        secondary: '#FF8DC6',
        accent: '#CEFF5D',
        background: '#111111',
        surface: 'rgba(255,255,255,0.05)',
        text: '#FFFFFF',
        textMuted: '#9CA3AF'
      }
    },
    dawn: {
      name: 'Dawn',
      description: 'Dégradés pastel apaisants',
      colors: {
        primary: '#FF6B9D',
        secondary: '#C44569',
        accent: '#F8B500',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        surface: 'rgba(255,255,255,0.1)',
        text: '#FFFFFF',
        textMuted: 'rgba(255,255,255,0.7)'
      }
    },
    forest: {
      name: 'Forest',
      description: 'Thème nature avec tons verts',
      colors: {
        primary: '#4ADE80',
        secondary: '#22C55E',
        accent: '#86EFAC',
        background: '#064E3B',
        surface: 'rgba(255,255,255,0.05)',
        text: '#ECFDF5',
        textMuted: '#6EE7B7'
      }
    },
    ocean: {
      name: 'Ocean',
      description: 'Thème océan avec tons bleus',
      colors: {
        primary: '#60A5FA',
        secondary: '#3B82F6',
        accent: '#93C5FD',
        background: '#0C4A6E',
        surface: 'rgba(255,255,255,0.05)',
        text: '#EFF6FF',
        textMuted: '#BFDBFE'
      }
    },
    minimal: {
      name: 'Minimal',
      description: 'Design épuré noir et blanc',
      colors: {
        primary: '#000000',
        secondary: '#666666',
        accent: '#999999',
        background: '#FFFFFF',
        surface: '#F5F5F5',
        text: '#000000',
        textMuted: '#666666'
      }
    },
    cyberpunk: {
      name: 'Cyberpunk',
      description: 'Néon et effets futuristes',
      colors: {
        primary: '#F0F',
        secondary: '#0FF',
        accent: '#FF0',
        background: '#0a0a0a',
        surface: 'rgba(255,0,255,0.1)',
        text: '#FFF',
        textMuted: '#999'
      }
    }
  },

  // Types de liens supportés avec icônes
  linkTypes: {
    social: { 
      icon: 'Users', 
      label: 'Réseau social',
      color: '#8B5CF6',
      examples: ['instagram.com', 'twitter.com', 'x.com', 'tiktok.com', 'linkedin.com', 'facebook.com']
    },
    website: { 
      icon: 'Globe', 
      label: 'Site web',
      color: '#3B82F6',
      examples: []
    },
    email: { 
      icon: 'Mail', 
      label: 'Email',
      color: '#EF4444',
      examples: ['mailto:']
    },
    phone: { 
      icon: 'Phone', 
      label: 'Téléphone',
      color: '#10B981',
      examples: ['tel:']
    },
    music: { 
      icon: 'Music', 
      label: 'Musique',
      color: '#1DB954',
      examples: ['spotify.com', 'soundcloud.com', 'apple.music']
    },
    video: { 
      icon: 'Video', 
      label: 'Vidéo',
      color: '#FF0000',
      examples: ['youtube.com', 'vimeo.com', 'twitch.tv']
    },
    shop: { 
      icon: 'ShoppingBag', 
      label: 'Boutique',
      color: '#F59E0B',
      examples: ['shopify.com', 'etsy.com', 'amazon.com']
    },
    donation: { 
      icon: 'Heart', 
      label: 'Donation',
      color: '#EC4899',
      examples: ['ko-fi.com', 'paypal.com', 'patreon.com', 'buymeacoffee.com']
    },
    custom: { 
      icon: 'Link', 
      label: 'Personnalisé',
      color: '#6B7280',
      examples: []
    }
  },

  // Layouts disponibles
  layouts: {
    list: { 
      name: 'Liste', 
      description: 'Liens empilés verticalement',
      icon: 'List'
    },
    grid: { 
      name: 'Grille', 
      description: 'Liens en grille 2 colonnes',
      icon: 'Grid2X2'
    },
    minimal: { 
      name: 'Minimal', 
      description: 'Sans cadre, texte seul',
      icon: 'Minus'
    },
    cards: { 
      name: 'Cartes', 
      description: 'Style carte avec ombres',
      icon: 'LayoutGrid'
    }
  },

  // Styles de boutons
  buttonStyles: {
    rounded: { name: 'Arrondi', radius: '1rem' },
    square: { name: 'Carré', radius: '0.5rem' },
    pill: { name: 'Pill', radius: '9999px' }
  },

  // Tailles de boutons
  buttonSizes: {
    sm: { name: 'Petit', height: '2.5rem', fontSize: '0.875rem' },
    md: { name: 'Moyen', height: '3rem', fontSize: '1rem' },
    lg: { name: 'Grand', height: '4rem', fontSize: '1.125rem' }
  },

  // Types de fond
  backgroundTypes: {
    particles: { name: 'Particules', description: 'Particules géométriques animées' },
    gradient: { name: 'Dégradé', description: 'Dégradés animés fluides' },
    solid: { name: 'Uni', description: 'Couleur unie' },
    image: { name: 'Image', description: 'Image personnalisée' },
    video: { name: 'Vidéo', description: 'Vidéo en arrière-plan' }
  }
};

// Feature flags pour activer/désactiver des fonctionnalités
export const FEATURES = {
  ENABLE_ANALYTICS: true,
  ENABLE_WIDGETS: true,
  ENABLE_CUSTOM_THEMES: true,
  ENABLE_LINK_SCHEDULING: false,
  ENABLE_PASSWORD_LINKS: false,
  ENABLE_EXPORT_IMPORT: true,
  ENABLE_QR_CODE: true
};

// Constantes de l'app
export const STORAGE_KEYS = {
  PROFILE: 'linktree_profile_v1',
  LINKS: 'linktree_links_v1',
  ANALYTICS: 'linktree_analytics_v1',
  SETTINGS: 'linktree_settings_v1',
  GAMIFICATION: 'linktree_gamification_v1',
  USERS_DATA: 'linktree_users_data_v1',
  AUTH_USER: 'linktree_auth_user_v1',
  AUTH_USERS: 'linktree_auth_users_v1',
  CUSTOM_CSS: 'linktree_custom_css_v1',
  CUSTOM_CSS_ENABLED: 'linktree_custom_css_enabled_v1'
};

// Validation
export const VALIDATION = {
  username: {
    minLength: 3,
    maxLength: 30,
    pattern: /^[a-zA-Z0-9_-]+$/
  },
  displayName: {
    minLength: 1,
    maxLength: 50
  },
  bio: {
    maxLength: 280
  },
  link: {
    titleMaxLength: 100,
    urlMaxLength: 500
  }
};
