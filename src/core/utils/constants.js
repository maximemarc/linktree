/**
 * Constantes globales de l'application
 */

// Emojis par défaut pour les types de liens
export const DEFAULT_ICONS = {
  social: ['📱', '💬', '📸', '🐦', '👥', '🌐'],
  website: ['🌐', '🔗', '🏠', '📍', '⭐'],
  email: ['📧', '✉️', '📨', '💌'],
  phone: ['📞', '📱', '☎️', '📟'],
  music: ['🎵', '🎶', '🎸', '🎹', '🎺', '🎻'],
  video: ['🎬', '📹', '🎥', '📺', '▶️'],
  shop: ['🛍️', '🛒', '🏪', '💰', '🎁'],
  donation: ['❤️', '💝', '🎗️', '💎', '🙏'],
  custom: ['🔗', '📌', '✨', '🎯', '🔖']
};

// Détection de type de lien par URL
export const URL_PATTERNS = {
  instagram: /instagram\.com/i,
  twitter: /twitter\.com/i,
  x: /x\.com/i,
  tiktok: /tiktok\.com/i,
  linkedin: /linkedin\.com/i,
  facebook: /facebook\.com/i,
  youtube: /youtube\.com|youtu\.be/i,
  spotify: /spotify\.com/i,
  soundcloud: /soundcloud\.com/i,
  twitch: /twitch\.tv/i,
  github: /github\.com/i,
  discord: /discord\.(gg|com)/i,
  paypal: /paypal\.(com|me)/i,
  kofi: /ko-fi\.com/i,
  patreon: /patreon\.com/i,
  buymeacoffee: /buymeacoffee\.com/i,
  shopify: /shopify\.com|myshopify\.com/i,
  etsy: /etsy\.com/i,
  amazon: /amazon\./i,
  mailto: /^mailto:/i,
  tel: /^tel:/i
};

// Animation variants pour Framer Motion
export const ANIMATIONS = {
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 }
  },
  fadeInUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 }
  },
  fadeInDown: {
    initial: { opacity: 0, y: -20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 20 }
  },
  scaleIn: {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.9 }
  },
  slideIn: {
    initial: { opacity: 0, x: -20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 20 }
  },
  stagger: {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  }
};

// Temps d'animation
export const DURATIONS = {
  fast: 0.15,
  normal: 0.3,
  slow: 0.5,
  slower: 0.8
};

// Easing functions
export const EASINGS = {
  smooth: [0.4, 0, 0.2, 1],
  bounce: [0.68, -0.55, 0.265, 1.55],
  spring: { type: 'spring', stiffness: 300, damping: 30 }
};

// Breakpoints responsive
export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536
};

// Routes de l'application
export const ROUTES = {
  HOME: '/',
  PUBLIC: '/:username',
  ADMIN: '/admin',
  EDITOR: '/admin/edit',
  EDITOR_SECTION: '/admin/edit/:section',
  SETTINGS: '/admin/settings',
  ANALYTICS: '/admin/analytics'
};

// Sections de l'éditeur
export const EDITOR_SECTIONS = {
  PROFILE: 'profile',
  LINKS: 'links',
  APPEARANCE: 'appearance',
  WIDGETS: 'widgets',
  SEO: 'seo'
};

// Messages d'erreur
export const ERROR_MESSAGES = {
  REQUIRED: 'Ce champ est requis',
  INVALID_URL: 'Veuillez entrer une URL valide',
  INVALID_EMAIL: 'Veuillez entrer un email valide',
  INVALID_USERNAME: 'Le nom d\'utilisateur ne peut contenir que des lettres, chiffres, tirets et underscores',
  USERNAME_LENGTH: 'Le nom d\'utilisateur doit faire entre 3 et 30 caractères',
  TITLE_LENGTH: 'Le titre doit faire entre 1 et 100 caractères',
  BIO_LENGTH: 'La bio ne peut pas dépasser 280 caractères',
  SAVE_ERROR: 'Une erreur est survenue lors de la sauvegarde',
  LOAD_ERROR: 'Une erreur est survenue lors du chargement'
};

// Messages de succès
export const SUCCESS_MESSAGES = {
  SAVED: 'Modifications sauvegardées avec succès !',
  LINK_ADDED: 'Lien ajouté avec succès !',
  LINK_UPDATED: 'Lien modifié avec succès !',
  LINK_DELETED: 'Lien supprimé avec succès !',
  PROFILE_UPDATED: 'Profil mis à jour avec succès !',
  EXPORT_SUCCESS: 'Données exportées avec succès !',
  IMPORT_SUCCESS: 'Données importées avec succès !'
};
