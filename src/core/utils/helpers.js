/**
 * Fonctions utilitaires
 */

import { URL_PATTERNS, DEFAULT_ICONS } from './constants';

/**
 * Détecte le type de lien à partir de l'URL
 * @param {string} url - L'URL à analyser
 * @returns {string} - Le type détecté
 */
export const detectLinkType = (url) => {
  if (!url) return 'custom';
  
  const lowerUrl = url.toLowerCase();
  
  if (URL_PATTERNS.instagram.test(lowerUrl)) return 'social';
  if (URL_PATTERNS.twitter.test(lowerUrl)) return 'social';
  if (URL_PATTERNS.x.test(lowerUrl)) return 'social';
  if (URL_PATTERNS.tiktok.test(lowerUrl)) return 'social';
  if (URL_PATTERNS.linkedin.test(lowerUrl)) return 'social';
  if (URL_PATTERNS.facebook.test(lowerUrl)) return 'social';
  if (URL_PATTERNS.discord.test(lowerUrl)) return 'social';
  
  if (URL_PATTERNS.youtube.test(lowerUrl)) return 'video';
  if (URL_PATTERNS.twitch.test(lowerUrl)) return 'video';
  
  if (URL_PATTERNS.spotify.test(lowerUrl)) return 'music';
  if (URL_PATTERNS.soundcloud.test(lowerUrl)) return 'music';
  
  if (URL_PATTERNS.shopify.test(lowerUrl)) return 'shop';
  if (URL_PATTERNS.etsy.test(lowerUrl)) return 'shop';
  if (URL_PATTERNS.amazon.test(lowerUrl)) return 'shop';
  
  if (URL_PATTERNS.paypal.test(lowerUrl)) return 'donation';
  if (URL_PATTERNS.kofi.test(lowerUrl)) return 'donation';
  if (URL_PATTERNS.patreon.test(lowerUrl)) return 'donation';
  if (URL_PATTERNS.buymeacoffee.test(lowerUrl)) return 'donation';
  
  if (URL_PATTERNS.mailto.test(lowerUrl)) return 'email';
  if (URL_PATTERNS.tel.test(lowerUrl)) return 'phone';
  
  return 'website';
};

/**
 * Récupère une icône par défaut pour un type de lien
 * @param {string} type - Le type de lien
 * @returns {string} - L'emoji correspondant
 */
export const getDefaultIcon = (type) => {
  const icons = DEFAULT_ICONS[type] || DEFAULT_ICONS.custom;
  return icons[Math.floor(Math.random() * icons.length)];
};

/**
 * Génère un ID unique
 * @returns {string} - ID unique
 */
export const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Formate une date relative (il y a X minutes/heures/jours)
 * @param {Date|string} date - La date à formater
 * @returns {string} - Date formatée
 */
export const formatRelativeTime = (date) => {
  const now = new Date();
  const past = new Date(date);
  const diffMs = now - past;
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffSecs < 60) return 'À l\'instant';
  if (diffMins < 60) return `Il y a ${diffMins} minute${diffMins > 1 ? 's' : ''}`;
  if (diffHours < 24) return `Il y a ${diffHours} heure${diffHours > 1 ? 's' : ''}`;
  if (diffDays < 30) return `Il y a ${diffDays} jour${diffDays > 1 ? 's' : ''}`;
  
  return past.toLocaleDateString('fr-FR');
};

/**
 * Formate un nombre avec séparateurs de milliers
 * @param {number} num - Le nombre à formater
 * @returns {string} - Nombre formaté
 */
export const formatNumber = (num) => {
  if (num === null || num === undefined) return '0';
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
};

/**
 * Abrège un grand nombre (1.2k, 1.5M)
 * @param {number} num - Le nombre à abréger
 * @returns {string} - Nombre abrégé
 */
export const abbreviateNumber = (num) => {
  if (num < 1000) return num.toString();
  if (num < 1000000) return (num / 1000).toFixed(1) + 'k';
  if (num < 1000000000) return (num / 1000000).toFixed(1) + 'M';
  return (num / 1000000000).toFixed(1) + 'B';
};

/**
 * Valide une URL
 * @param {string} url - L'URL à valider
 * @returns {boolean} - True si valide
 */
export const isValidUrl = (url) => {
  if (!url) return false;
  
  // Accepte mailto: et tel:
  if (url.startsWith('mailto:') || url.startsWith('tel:')) {
    return true;
  }
  
  try {
    new URL(url.startsWith('http') ? url : `https://${url}`);
    return true;
  } catch {
    return false;
  }
};

/**
 * Normalise une URL (ajoute https:// si nécessaire)
 * @param {string} url - L'URL à normaliser
 * @returns {string} - URL normalisée
 */
export const normalizeUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('mailto:') || url.startsWith('tel:') || url.startsWith('http')) {
    return url;
  }
  return `https://${url}`;
};

/**
 * Tronque un texte à une longueur donnée
 * @param {string} text - Le texte à tronquer
 * @param {number} maxLength - Longueur maximale
 * @returns {string} - Texte tronqué
 */
export const truncate = (text, maxLength = 50) => {
  if (!text || text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + '...';
};

/**
 * Copie du texte dans le presse-papiers
 * @param {string} text - Le texte à copier
 * @returns {Promise<boolean>} - Succès de la copie
 */
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy:', err);
    return false;
  }
};

/**
 * Télécharge un fichier JSON
 * @param {object} data - Les données à télécharger
 * @param {string} filename - Nom du fichier
 */
export const downloadJSON = (data, filename = 'data.json') => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Lit un fichier JSON uploadé
 * @param {File} file - Le fichier à lire
 * @returns {Promise<object>} - Les données JSON
 */
export const readJSONFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        resolve(data);
      } catch (err) {
        reject(new Error('Fichier JSON invalide'));
      }
    };
    reader.onerror = () => reject(new Error('Erreur de lecture du fichier'));
    reader.readAsText(file);
  });
};

/**
 * Convertit un fichier en base64
 * @param {File} file - Le fichier à convertir
 * @returns {Promise<string>} - Data URL base64
 */
export const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Compresse une image
 * @param {string} base64 - Image en base64
 * @param {number} maxWidth - Largeur maximale
 * @param {number} quality - Qualité (0-1)
 * @returns {Promise<string>} - Image compressée en base64
 */
export const compressImage = (base64, maxWidth = 800, quality = 0.8) => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      let width = img.width;
      let height = img.height;
      
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }
      
      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
  });
};

/**
 * Débounce une fonction
 * @param {Function} func - La fonction à debounce
 * @param {number} wait - Temps d'attente en ms
 * @returns {Function} - Fonction debounced
 */
export const debounce = (func, wait = 300) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * Vérifie si l'appareil est mobile
 * @returns {boolean} - True si mobile
 */
export const isMobile = () => {
  return window.innerWidth < 768 || 
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
};

/**
 * Vérifie si l'appareil supporte le touch
 * @returns {boolean} - True si touch supporté
 */
export const isTouchDevice = () => {
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
};

/**
 * Génère un QR Code pour une URL (utilise une API externe)
 * @param {string} url - L'URL à encoder
 * @param {number} size - Taille du QR code
 * @returns {string} - URL de l'image QR code
 */
export const generateQRCodeUrl = (url, size = 200) => {
  const encodedUrl = encodeURIComponent(url);
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodedUrl}`;
};
